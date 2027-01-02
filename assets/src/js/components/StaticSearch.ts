import { searchWords, splitMatches } from '../lib/highlight';
import { isCurrentFilter, pageFilterHref } from '../lib/search';
import { Component } from './Component';
import { NavPill } from './NavPill';

/** The Static Interactivity plugin's search events used here. */
declare global {
	interface HTMLElementEventMap {
		'dmsi:search:title': CustomEvent<{ query: string; element: HTMLElement }>;
		'dmsi:search:item': CustomEvent<{ item: HTMLElement }>;
		'dmsi:search:results': CustomEvent<{ total: number; container: HTMLElement }>;
		'dmsi:search:empty': CustomEvent<{ query: string; container: HTMLElement }>;
	}
}

/** Parts of a result the matched words are underlined in. */
const HIGHLIGHTED = '.wp-block-post-title, .wp-block-post-excerpt';

/**
 * Gives the plugin's search results the theme's search page: the "Results for"
 * heading, the result count, underlined matches and the "nothing matches"
 * panel. Does nothing unless the theme handed over its markup, which it only
 * does once the site owner has opted in.
 */
export class StaticSearch extends Component {
	private markup: HTMLTemplateElement | null = null;
	private bar: Element | null = null;
	private pill: NavPill | null = null;

	init(): void {
		const template = this.root.querySelector<HTMLTemplateElement>(':scope > template');
		this.markup = template?.content.querySelector('template[data-dmn-search]') ?? null;
		if (!this.markup) {
			return;
		}
		this.bar = template?.content.querySelector('.dm-archive__bar') ?? null;

		this.listen<'dmsi:search:title'>(this.root, 'dmsi:search:title', (event) =>
			this.setTitle(event),
		);
		this.listen<'dmsi:search:item'>(this.root, 'dmsi:search:item', (event) =>
			this.highlight(event.detail.item),
		);
		this.listen<'dmsi:search:results'>(this.root, 'dmsi:search:results', (event) => {
			this.setCount(event.detail.container, event.detail.total);
			this.stylePager(event.detail.container);
			this.linkFilters(event.detail.container);
		});
		this.listen<'dmsi:search:empty'>(this.root, 'dmsi:search:empty', (event) =>
			this.showNoResults(event),
		);
	}

	private setTitle(event: HTMLElementEventMap['dmsi:search:title']): void {
		const { query, element } = event.detail;
		event.preventDefault();

		const searched = document.createElement('strong');
		searched.textContent = `“${query}”`;
		element.replaceChildren(`${this.markup?.dataset.heading ?? ''} `, searched);

		const field = document.querySelector<HTMLInputElement>('.dm-find__field input[name="s"]');
		if (field) {
			field.value = query;
		}
	}

	private highlight(item: HTMLElement): void {
		const words = searchWords(window.location.search);
		for (const part of item.querySelectorAll(HIGHLIGHTED)) {
			const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
			const nodes: Text[] = [];
			while (walker.nextNode()) {
				nodes.push(walker.currentNode as Text);
			}

			for (const node of nodes) {
				node.replaceWith(
					...splitMatches(node.data, words).map(({ text, hit }) => {
						if (!hit) {
							return text;
						}
						const mark = document.createElement('mark');
						mark.className = 'dm-hit';
						mark.textContent = text;
						return mark;
					}),
				);
			}
		}
	}

	private setCount(container: HTMLElement, total: number): void {
		const count = container.querySelector('.dm-find__count');
		const format = this.markup?.getAttribute(total === 1 ? 'data-count-one' : 'data-count-many');
		if (count && format) {
			count.textContent = format.replace('%s', total.toLocaleString(document.documentElement.lang));
		}
	}

	/** The plugin lays its pager out inline; hand that over to the stylesheet. */
	private stylePager(container: HTMLElement): void {
		const pager = container.querySelector('.supabase-pagination');
		pager?.removeAttribute('style');
		pager?.classList.add('dm-results-pager');
	}

	/**
	 * The All / Blog / Projects links arrive as copies pointing at the home page.
	 * Point them here, mark the current one and give the switch its pill.
	 */
	private linkFilters(container: HTMLElement): void {
		const nav = container.querySelector<HTMLElement>('.dm-filters');
		if (!nav) {
			return;
		}

		const { pathname, search } = window.location;
		for (const link of nav.querySelectorAll<HTMLAnchorElement>('a[href]')) {
			const href = link.getAttribute('href') ?? '';
			if (isCurrentFilter(href, search)) {
				link.setAttribute('aria-current', 'page');
			} else {
				link.removeAttribute('aria-current');
			}
			link.setAttribute('href', pageFilterHref(href, pathname, search));
		}

		this.pill?.destroy();
		this.pill = new NavPill(nav);
		this.pill.init();
	}

	private showNoResults(event: HTMLElementEventMap['dmsi:search:empty']): void {
		const { query, container } = event.detail;
		// With nothing searched, the plugin's own prompt is the right message.
		if (!query || !this.markup) {
			return;
		}
		event.preventDefault();

		const panel = this.markup.content.cloneNode(true) as DocumentFragment;
		// The panel's suggestions link to the home page, which cannot search on a
		// static site; point them at this page instead.
		for (const link of panel.querySelectorAll<HTMLAnchorElement>('a[href^="/?s="]')) {
			link.setAttribute(
				'href',
				`${window.location.pathname}${link.getAttribute('href')?.slice(1)}`,
			);
		}
		// Keep the filters above the panel: an empty filter needs a way back.
		const wrapper = panel.querySelector('.dm-archive__body');
		if (this.bar && wrapper) {
			wrapper.prepend(this.bar.cloneNode(true));
		}
		container.replaceChildren(panel);
		this.setCount(container, 0);
		this.linkFilters(container);
	}
}
