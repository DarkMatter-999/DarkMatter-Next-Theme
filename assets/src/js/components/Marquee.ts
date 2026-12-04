import { prefersReducedMotion } from '../lib/motion';
import { Component } from './Component';

/**
 * Makes a list of words drift sideways in a loop. The items are duplicated
 * (hidden from assistive tech) so the strip can slide half its width and
 * restart without a visible jump. Without JavaScript, or with reduced motion,
 * the list stays still.
 */
export class Marquee extends Component {
	private clones: HTMLElement[] = [];

	init(): void {
		if (prefersReducedMotion()) {
			return;
		}
		this.clones = [...this.root.children].map((item) => {
			const clone = item.cloneNode(true) as HTMLElement;
			clone.setAttribute('aria-hidden', 'true');
			return clone;
		});
		this.root.append(...this.clones);
		this.root.classList.add('is-running');
	}

	override destroy(): void {
		super.destroy();
		for (const clone of this.clones) {
			clone.remove();
		}
		this.clones = [];
		this.root.classList.remove('is-running');
	}
}
