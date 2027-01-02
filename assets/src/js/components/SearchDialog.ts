import {
	categoryPostsUrl,
	categoryUrl,
	type IndexEntry,
	indexHit,
	indexSearchUrl,
	isSubtype,
	moveIndex,
	type PostEntry,
	postHit,
	resultsUrl,
	type SearchHit,
	searchUrl,
} from '../lib/search';
import { Component } from './Component';

/** The Static Interactivity plugin's settings used here. */
declare global {
	interface Window {
		dmSISettings?: {
			supabase_url?: string;
			supabase_anon_key?: string;
			/** Added by the theme once the site owner has opted in. */
			dmn_dialog?: boolean;
		};
	}
}

const TRIGGER = '.dm-search .wp-block-search__button';
const OPENERS = `${TRIGGER}, .dm-search-opener .wp-block-button__link`;
const FOCUSABLE = 'input, button, a[href]';
const CHIP_PREFIX = 'dm-search-panel__chip--';
const DEBOUNCE_MS = 200;

/**
 * Turns the header's Search block into a command-palette dialog: it opens from
 * the search buttons or Ctrl/Cmd + K, filters by post type, lists live results
 * from the REST search endpoint (or the Static Interactivity index, once the
 * site owner has opted in) and is driven from the keyboard. Without
 * JavaScript the search buttons submit the normal search form instead.
 */
export class SearchDialog extends Component {
	private input!: HTMLInputElement;
	private results!: HTMLElement;
	private empty!: HTMLElement;
	private recent!: HTMLElement;
	private matches!: HTMLElement;
	private allResults: HTMLElement | null = null;
	private chips: HTMLElement[] = [];
	private kinds = new Map<string, string>();
	private subtype = 'any';
	private readonly categoryIds = new Map<string, number | null>();
	private hits: HTMLAnchorElement[] = [];
	private active = -1;
	private opener: HTMLElement | null = null;
	private pending: AbortController | null = null;
	private timer = 0;

	init(): void {
		const input = this.root.querySelector<HTMLInputElement>('.wp-block-search__input');
		const results = this.root.querySelector<HTMLElement>('.dm-search-panel__results');
		const empty = this.root.querySelector<HTMLElement>('.dm-search-panel__empty');
		const recent = this.root.querySelector<HTMLElement>('.dm-search-panel__label--recent');
		const matches = this.root.querySelector<HTMLElement>('.dm-search-panel__label--matches');
		if (!input || !results || !empty || !recent || !matches) {
			return;
		}
		this.input = input;
		this.results = results;
		this.empty = empty;
		this.recent = recent;
		this.matches = matches;
		this.allResults = this.root.querySelector<HTMLElement>('.dm-search-panel__all');

		this.setUpAccessibility();
		this.chips = [...this.root.querySelectorAll<HTMLElement>(`[class*="${CHIP_PREFIX}"]`)];
		for (const chip of this.chips) {
			const subtype = this.subtypeOf(chip);
			if (subtype !== 'any') {
				this.kinds.set(subtype, chip.textContent?.trim() ?? subtype);
			}
		}
		this.select('any', false);

		// Core's Interactivity directives would relabel the button "Expand search
		// field" and expand an inline input; here it opens the dialog instead.
		const name = this.root.querySelector('.wp-block-search__label')?.textContent?.trim();
		for (const trigger of document.querySelectorAll(TRIGGER)) {
			for (const attribute of trigger.getAttributeNames()) {
				if (attribute.startsWith('data-wp-')) {
					trigger.removeAttribute(attribute);
				}
			}
			if (name) {
				trigger.setAttribute('aria-label', name);
			}
			trigger.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
			trigger.setAttribute('aria-haspopup', 'dialog');
			trigger.setAttribute('aria-expanded', 'false');
			trigger.removeAttribute('aria-controls');
		}

		this.listen(document, 'click', this.onDocumentClick, { capture: true });
		this.listen(document, 'keydown', this.onDocumentKey);
		this.listen(this.root, 'keydown', this.onDialogKey);
		this.listen(this.input, 'input', this.onInput);
	}

	override destroy(): void {
		super.destroy();
		this.pending?.abort();
		window.clearTimeout(this.timer);
	}

	private get isOpen(): boolean {
		return this.root.classList.contains('is-open');
	}

	private setUpAccessibility(): void {
		const label = this.root.querySelector<HTMLElement>('.wp-block-search__label');
		this.root.setAttribute('role', 'dialog');
		this.root.setAttribute('aria-modal', 'true');
		if (label) {
			label.id ||= 'dm-search-label';
			this.root.setAttribute('aria-labelledby', label.id);
		}
		this.results.id = 'dm-search-results';
		this.results.setAttribute('role', 'listbox');
		this.input.setAttribute('role', 'combobox');
		this.input.setAttribute('aria-autocomplete', 'list');
		this.input.setAttribute('aria-expanded', 'false');
		this.input.setAttribute('aria-controls', this.results.id);
		this.input.setAttribute('autocomplete', 'off');
		for (const note of [this.recent, this.matches, this.empty]) {
			note.setAttribute('aria-live', 'polite');
		}
	}

	private subtypeOf(chip: HTMLElement): string {
		const name = [...chip.classList].find((c) => c.startsWith(CHIP_PREFIX));
		return name ? name.slice(CHIP_PREFIX.length) : 'any';
	}

	private readonly onDocumentClick = (event: Event): void => {
		const target = event.target as Element;
		if (target.closest(OPENERS)) {
			event.preventDefault();
			event.stopPropagation();
			this.open(target.closest<HTMLElement>(OPENERS));
		} else if (this.isOpen && target.closest('.dm-search-panel__close, .dm-search-dialog__scrim')) {
			this.close();
		} else if (this.isOpen) {
			const chip = target.closest<HTMLElement>(`[class*="${CHIP_PREFIX}"]`);
			if (chip && this.root.contains(chip)) {
				this.select(this.subtypeOf(chip), true);
			}
		}
	};

	private readonly onDocumentKey = (event: Event): void => {
		const { ctrlKey, metaKey, key } = event as KeyboardEvent;
		if ((ctrlKey || metaKey) && key.toLowerCase() === 'k') {
			event.preventDefault();
			if (this.isOpen) {
				this.close();
			} else {
				// Closing hands focus back to wherever the visitor was.
				this.open(document.activeElement as HTMLElement | null);
			}
		}
	};

	private readonly onDialogKey = (event: Event): void => {
		const keyEvent = event as KeyboardEvent;
		switch (keyEvent.key) {
			case 'Escape':
				keyEvent.preventDefault();
				this.close();
				break;
			case 'ArrowDown':
			case 'ArrowUp':
				keyEvent.preventDefault();
				this.setActive(
					moveIndex(this.active, keyEvent.key === 'ArrowDown' ? 1 : -1, this.hits.length),
				);
				break;
			case 'Enter':
				// With no result picked, the form submits to the results page.
				if (keyEvent.target === this.input) {
					const hit = this.hits[this.active];
					if (hit) {
						keyEvent.preventDefault();
						window.location.assign(hit.href);
					}
				}
				break;
			case 'Tab':
				this.trapFocus(keyEvent);
				break;
		}
	};

	/** Offers the full results page as soon as there is something to search. */
	private linkAllResults(): void {
		const link = this.allResults?.querySelector('a');
		const action = this.input.form?.action;
		if (!this.allResults || !link || !action) {
			return;
		}
		const query = this.input.value.trim();
		this.allResults.hidden = query === '';
		link.href = resultsUrl(action, query);
	}

	private readonly onInput = (): void => {
		this.linkAllResults();
		window.clearTimeout(this.timer);
		this.timer = window.setTimeout(() => void this.load(), DEBOUNCE_MS);
	};

	private open(opener: HTMLElement | null): void {
		if (this.isOpen) {
			return;
		}
		this.opener = opener;
		document
			.querySelector<HTMLElement>(
				'.wp-block-navigation__responsive-container.is-menu-open .wp-block-navigation-overlay-close',
			)
			?.click();
		this.root.classList.add('is-open');
		document.documentElement.classList.add('dm-search-open');
		this.setExpanded(true);
		this.input.focus();
		this.linkAllResults();
		void this.load();
	}

	private close(): void {
		this.root.classList.remove('is-open');
		document.documentElement.classList.remove('dm-search-open');
		this.setExpanded(false);
		this.pending?.abort();
		this.opener?.focus();
	}

	private setExpanded(expanded: boolean): void {
		for (const trigger of document.querySelectorAll(TRIGGER)) {
			trigger.setAttribute('aria-expanded', String(expanded));
		}
	}

	private select(subtype: string, reload: boolean): void {
		this.subtype = subtype;
		for (const chip of this.chips) {
			chip
				.querySelector('button')
				?.setAttribute('aria-pressed', String(this.subtypeOf(chip) === subtype));
		}
		if (reload) {
			void this.load();
		}
	}

	private async load(): Promise<void> {
		this.pending?.abort();
		const controller = new AbortController();
		this.pending = controller;
		const query = this.input.value.trim();
		const root = new URL(
			document.querySelector<HTMLLinkElement>('link[rel="https://api.w.org/"]')?.href ??
				'/wp-json/',
			window.location.href,
		).href;
		let hits: SearchHit[] = [];
		try {
			hits = window.dmSISettings?.dmn_dialog
				? await this.fetchIndexHits(query, controller.signal)
				: await this.fetchHits(root, query, controller.signal);
		} catch {
			if (controller.signal.aborted) {
				return;
			}
		}
		this.render(hits, query !== '');
	}

	/** The plugin's index answers on a static copy, where the REST API does not exist. */
	private async fetchIndexHits(query: string, signal: AbortSignal): Promise<SearchHit[]> {
		const { supabase_url: url = '', supabase_anon_key: key = '' } = window.dmSISettings ?? {};
		const response = await fetch(indexSearchUrl(url, query, this.subtype), {
			headers: { apikey: key, Authorization: `Bearer ${key}` },
			signal,
		});
		const rows = response.ok ? ((await response.json()) as IndexEntry[]) : [];
		return rows.map((row) => indexHit(row, this.subtype));
	}

	/** Post-type chips use the search endpoint; any other chip is a category. */
	private async fetchHits(root: string, query: string, signal: AbortSignal): Promise<SearchHit[]> {
		if (isSubtype(this.subtype)) {
			const response = await fetch(searchUrl(root, query, this.subtype), { signal });
			return response.ok ? ((await response.json()) as SearchHit[]) : [];
		}
		const id = await this.categoryId(root, this.subtype, signal);
		if (id === null) {
			return [];
		}
		const response = await fetch(categoryPostsUrl(root, query, id), { signal });
		const posts = response.ok ? ((await response.json()) as PostEntry[]) : [];
		return posts.map((post) => postHit(post, this.subtype));
	}

	private async categoryId(
		root: string,
		slug: string,
		signal: AbortSignal,
	): Promise<number | null> {
		const known = this.categoryIds.get(slug);
		if (known !== undefined) {
			return known;
		}
		const response = await fetch(categoryUrl(root, slug), { signal });
		const found = response.ok ? ((await response.json()) as Array<{ id: number }>) : [];
		const id = found[0]?.id ?? null;
		this.categoryIds.set(slug, id);
		return id;
	}

	private render(hits: SearchHit[], searching: boolean): void {
		this.hits = hits.map((hit, index) => {
			const link = document.createElement('a');
			link.className = 'dm-search-panel__result';
			link.href = hit.url;
			link.id = `dm-search-option-${index}`;
			link.setAttribute('role', 'option');
			const title = document.createElement('span');
			title.className = 'dm-search-panel__title';
			title.textContent = this.decode(hit.title);
			const kind = document.createElement('span');
			kind.className = 'dm-search-panel__kind';
			kind.textContent = this.kinds.get(hit.subtype) ?? hit.subtype;
			link.append(title, kind);
			this.listen(link, 'pointerenter', () => this.setActive(index));
			return link;
		});
		this.results.replaceChildren(...this.hits);
		this.recent.hidden = searching || hits.length === 0;
		this.matches.hidden = !searching || hits.length === 0;
		this.empty.hidden = hits.length > 0;
		this.input.setAttribute('aria-expanded', String(hits.length > 0));
		// Nothing is picked until the visitor moves to a result.
		this.setActive(-1);
	}

	private setActive(index: number): void {
		this.active = index;
		this.hits.forEach((link, i) => {
			link.classList.toggle('is-active', i === index);
			link.setAttribute('aria-selected', String(i === index));
		});
		const hit = this.hits[index];
		if (hit) {
			this.input.setAttribute('aria-activedescendant', hit.id);
			hit.scrollIntoView({ block: 'nearest' });
		} else {
			this.input.removeAttribute('aria-activedescendant');
		}
	}

	/** REST titles arrive HTML-encoded (for example `&#8217;`). */
	private decode(text: string): string {
		return new DOMParser().parseFromString(text, 'text/html').documentElement.textContent ?? text;
	}

	private trapFocus(event: KeyboardEvent): void {
		const items = [...this.root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
			(el) => el.offsetParent !== null,
		);
		const first = items[0];
		const last = items[items.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last?.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first?.focus();
		}
	}
}
