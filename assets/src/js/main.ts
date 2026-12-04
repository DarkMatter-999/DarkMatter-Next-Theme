import type { Component } from './components/Component';
import { GiantName } from './components/GiantName';
import { Marquee } from './components/Marquee';
import { NavPill } from './components/NavPill';
import { SearchDialog } from './components/SearchDialog';
import { StickyHeader } from './components/StickyHeader';

type ComponentConstructor = new (root: HTMLElement) => Component;

/** Maps a CSS selector to the component that enhances every match. */
const COMPONENTS: ReadonlyArray<readonly [string, ComponentConstructor]> = [
	['.dm-header', StickyHeader],
	['.dm-header .dm-nav', NavPill],
	['.dm-search-dialog', SearchDialog],
	['.dm-giant', GiantName],
	['.dm-marquee__list', Marquee],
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
