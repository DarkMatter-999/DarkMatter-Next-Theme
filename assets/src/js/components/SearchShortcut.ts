import { Component } from './Component';

/** Opens the core Search block when the visitor presses Ctrl/Cmd + K. */
export class SearchShortcut extends Component {
	init(): void {
		this.root
			.querySelector('.wp-block-search__button')
			?.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
		this.listen(document, 'keydown', (event) => {
			const { ctrlKey, metaKey, key } = event as KeyboardEvent;
			if ((ctrlKey || metaKey) && key.toLowerCase() === 'k') {
				const trigger = this.root.querySelector<HTMLButtonElement>('.wp-block-search__button');
				if (trigger) {
					event.preventDefault();
					trigger.click();
					this.root.querySelector<HTMLInputElement>('.wp-block-search__input')?.focus();
				}
			}
		});
	}
}
