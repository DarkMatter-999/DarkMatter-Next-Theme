import { prefersReducedMotion } from '../lib/motion';
import { Component } from './Component';

export interface Axes {
	wght: number;
	wdth: number;
}

const MIN: Axes = { wght: 200, wdth: 75 };
const MAX: Axes = { wght: 800, wdth: 100 };

/**
 * Resting axes: weight and width fall from the first letter to the last
 * (bold to thin).
 *
 * @param index Zero-based letter position.
 */
export function restingAxes(index: number): Axes {
	return { wght: MAX.wght - index * 60, wdth: MAX.wdth - index * 2.5 };
}

/**
 * Axes for a letter while the pointer is over another one; the swell fades
 * with distance.
 *
 * @param index   Zero-based letter position.
 * @param hovered Zero-based position of the letter under the pointer.
 */
export function swellAxes(index: number, hovered: number): Axes {
	const distance = Math.abs(index - hovered);
	return {
		wght: Math.max(MIN.wght, MAX.wght - distance * 190),
		wdth: Math.max(MIN.wdth, MAX.wdth - distance * 9),
	};
}

/** Splits the footer name into letters that swell towards the pointer. */
export class GiantName extends Component {
	private chars: HTMLElement[] = [];

	init(): void {
		const text = this.root.textContent?.trim() ?? '';
		if (!text) {
			return;
		}

		// The footer name repeats the site title, so hide the letters from assistive tech.
		this.root.setAttribute('aria-hidden', 'true');
		this.root.replaceChildren(
			...[...text].map((letter) => {
				const char = document.createElement('span');
				char.className = 'dm-giant__char';
				char.textContent = letter;
				return char;
			}),
		);
		this.chars = [...this.root.querySelectorAll<HTMLElement>('.dm-giant__char')];
		this.apply((index) => restingAxes(index), null);

		if (prefersReducedMotion()) {
			return;
		}
		this.chars.forEach((char, index) => {
			this.listen(char, 'pointerenter', () => this.apply((i) => swellAxes(i, index), index));
		});
		this.listen(this.root, 'pointerleave', () => this.apply((i) => restingAxes(i), null));
	}

	private apply(axes: (index: number) => Axes, near: number | null): void {
		this.chars.forEach((char, index) => {
			const { wght, wdth } = axes(index);
			char.style.setProperty('--w', String(wght));
			char.style.setProperty('--wd', String(wdth));
			char.classList.toggle('is-near', index === near);
		});
	}
}
