import { Component } from './Component';

/** How long the button reads "Copied" before it goes back. */
const COPIED_MS = 1600;

/** Adds a Copy button to a code block. The code stays readable without it. */
export class CopyCode extends Component {
	private readonly button = document.createElement('button');
	private timer = 0;

	init(): void {
		this.button.type = 'button';
		this.button.className = 'dm-code__copy';
		this.button.textContent = 'Copy';
		this.root.append(this.button);
		this.listen(this.button, 'click', this.copy);
	}

	override destroy(): void {
		super.destroy();
		window.clearTimeout(this.timer);
		this.button.remove();
	}

	private readonly copy = async (): Promise<void> => {
		try {
			await navigator.clipboard.writeText(this.root.textContent ?? '');
		} catch {
			// Clipboard access can be refused; the label stays as it is.
			return;
		}
		this.button.textContent = 'Copied';
		window.clearTimeout(this.timer);
		this.timer = window.setTimeout(() => {
			this.button.textContent = 'Copy';
		}, COPIED_MS);
	};
}
