import { currentIndex } from '../lib/contents';
import { Component } from './Component';

/** A heading counts as current once its top is within this many pixels of the window top. */
const READING_OFFSET = 220;

/** Width at which the contents panel is always open (matches the `lg` breakpoint in SCSS). */
const DESKTOP = '(min-width: 900px)';

/**
 * Enhances the Contents block: marks the section being read and, below the
 * desktop width, collapses the panel (it stays open when scripting is off).
 */
export class Contents extends Component {
	private readonly desktop = window.matchMedia(DESKTOP);
	private links: HTMLAnchorElement[] = [];
	private headings: HTMLElement[] = [];
	private ticking = false;

	init(): void {
		const panel = this.root.querySelector('details');
		const title = this.root.querySelector('summary');

		this.links = [...this.root.querySelectorAll<HTMLAnchorElement>('.dm-contents__list a')];
		this.headings = this.links
			.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
			.filter((heading): heading is HTMLElement => heading !== null);
		if (this.headings.length !== this.links.length) {
			return;
		}

		if (panel && title) {
			const sync = (): void => {
				panel.open = this.desktop.matches;
			};
			sync();
			this.listen(this.desktop, 'change', sync);
			// The panel cannot be closed on desktop.
			this.listen(title, 'click', (event) => {
				if (this.desktop.matches) {
					event.preventDefault();
				}
			});
			this.listen(this.root, 'click', (event) => {
				if (!this.desktop.matches && (event.target as Element).closest('a')) {
					panel.open = false;
				}
			});
		}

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
		const tops = this.headings.map((heading) => heading.getBoundingClientRect().top);
		const current = currentIndex(tops, READING_OFFSET);
		this.links.forEach((link, index) => {
			const isCurrent = index === current;
			link.classList.toggle('is-current', isCurrent);
			if (isCurrent) {
				link.setAttribute('aria-current', 'location');
			} else {
				link.removeAttribute('aria-current');
			}
		});
		this.ticking = false;
	}
}
