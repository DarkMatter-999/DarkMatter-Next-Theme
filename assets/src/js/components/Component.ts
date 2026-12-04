/**
 * Base class for every front-end behaviour.
 *
 * A component owns one root element and everything it listens to. Listeners are
 * registered through `listen()` so `destroy()` can remove them all at once,
 * which keeps components free of leaked state.
 */
export abstract class Component<T extends HTMLElement = HTMLElement> {
	private readonly abortController = new AbortController();

	// eslint-disable-next-line no-useless-constructor -- TypeScript parameter property.
	constructor(protected readonly root: T) {}

	/** Attach behaviour. Called once by the bootstrap. */
	abstract init(): void;

	/** Remove every listener registered through `listen()`. */
	destroy(): void {
		this.abortController.abort();
	}

	protected listen<K extends keyof HTMLElementEventMap>(
		target: EventTarget,
		type: K | string,
		handler: (event: HTMLElementEventMap[K]) => void,
		options: AddEventListenerOptions = {},
	): void {
		target.addEventListener(type, handler as EventListener, {
			...options,
			signal: this.abortController.signal,
		});
	}
}
