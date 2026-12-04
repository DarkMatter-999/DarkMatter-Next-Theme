import { Component } from './Component';

const SCROLL_THRESHOLD = 200;

/** Toggles `is-scrolled` on the header so CSS can tighten it after the page scrolls. */
export class StickyHeader extends Component {
	private ticking = false;

	init(): void {
		this.listen(window, 'scroll', this.onScroll, { passive: true });
		this.update();
	}

	private readonly onScroll = (): void => {
		if (this.ticking) {
			return;
		}
		this.ticking = true;
		window.requestAnimationFrame(() => this.update());
	};

	private update(): void {
		this.root.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);
		this.ticking = false;
	}
}
