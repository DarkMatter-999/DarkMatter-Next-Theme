/** Whether the visitor asked the OS to reduce motion. Read at call time so it stays current. */
export function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
