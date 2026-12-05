import { Component } from './Component';

/**
 * Adds a pill that slides to the hovered, focused or current link of a
 * Navigation block. Works for any number of items; positions come from layout.
 */
export class NavPill extends Component {
	private readonly pill = document.createElement('span');
	private items: HTMLElement[] = [];
	private list: HTMLElement | null = null;
	private current: HTMLElement | null = null;

	init(): void {
		const list = this.root.querySelector<HTMLElement>('.wp-block-navigation__container');
		if (!list) {
			return;
		}

		this.list = list;
		this.items = [...list.querySelectorAll<HTMLElement>(':scope > .wp-block-navigation-item')];
		this.pill.className = 'dm-nav__pill';
		this.pill.setAttribute('aria-hidden', 'true');
		list.prepend(this.pill);

		for (const item of this.items) {
			this.listen(item, 'pointerenter', () => this.moveTo(item));
			this.listen(item, 'focusin', () => this.moveTo(item));
		}
		this.listen(list, 'pointerleave', this.settle);
		this.listen(list, 'focusout', (event) => {
			if (!list.contains((event as FocusEvent).relatedTarget as Node | null)) {
				this.settle();
			}
		});
		this.listen(window, 'resize', this.settle);

		// Place the pill without sliding it in from the full width, and again once
		// the fonts have loaded and the links have their final widths.
		this.place();
		void document.fonts?.ready.then(() => this.place());
	}

	override destroy(): void {
		super.destroy();
		this.pill.remove();
	}

	/** Puts the pill over the current link at once; it only fades in. */
	private place(): void {
		this.pill.classList.add('is-placing');
		void this.pill.offsetWidth;
		this.settle();
		void this.pill.offsetWidth;
		this.pill.classList.remove('is-placing');
	}

	private readonly settle = (): void => {
		this.moveTo(this.items.find((item) => item.querySelector('[aria-current="page"]')) ?? null);
	};

	/**
	 * Places the pill over an item. The pill is positioned by its left and right
	 * edges so CSS can move the leading and trailing edge at different speeds.
	 */
	private moveTo(item: HTMLElement | null): void {
		this.pill.classList.toggle('is-visible', item !== null);
		if (!item || !this.list) {
			return;
		}
		if (this.current && this.current !== item) {
			this.pill.classList.toggle('is-backward', item.offsetLeft < this.current.offsetLeft);
		}
		this.current = item;
		this.pill.style.setProperty('--pill-left', `${item.offsetLeft}px`);
		this.pill.style.setProperty(
			'--pill-right',
			`${this.list.clientWidth - item.offsetLeft - item.offsetWidth}px`,
		);
	}
}
