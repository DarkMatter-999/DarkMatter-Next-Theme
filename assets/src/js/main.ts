import type { Component } from './components/Component';
import { GiantName } from './components/GiantName';
import { NavPill } from './components/NavPill';
import { SearchShortcut } from './components/SearchShortcut';
import { StickyHeader } from './components/StickyHeader';

type ComponentConstructor = new (root: HTMLElement) => Component;

/** Maps a CSS selector to the component that enhances every match. */
const COMPONENTS: ReadonlyArray<readonly [string, ComponentConstructor]> = [
	['.dm-header', StickyHeader],
	['.dm-header .dm-nav', NavPill],
	['.dm-header .dm-search', SearchShortcut],
	['.dm-giant', GiantName],
];

function boot(): void {
	for (const [selector, component] of COMPONENTS) {
		for (const root of document.querySelectorAll<HTMLElement>(selector)) {
			new component(root).init();
		}
	}
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', boot);
} else {
	boot();
}
