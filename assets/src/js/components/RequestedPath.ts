import { Component } from './Component';

/**
 * Shows the address that was asked for on the 404 page. The path goes in as
 * text, never as markup, so it cannot inject anything. Without JavaScript the
 * line keeps its plain wording from the template.
 */
export class RequestedPath extends Component {
	init(): void {
		this.root.textContent = window.location.pathname;
	}
}
