import type { Component } from './components/Component';
import { Contents } from './components/Contents';
import { CopyCode } from './components/CopyCode';
import { GiantName } from './components/GiantName';
import { Marquee } from './components/Marquee';
import { NavPill } from './components/NavPill';
import { RequestedPath } from './components/RequestedPath';
import { SearchDialog } from './components/SearchDialog';
import { SearchFilters } from './components/SearchFilters';
import { StaticSearch } from './components/StaticSearch';
import { StickyHeader } from './components/StickyHeader';

type ComponentConstructor = new (root: HTMLElement) => Component;

/** Maps a CSS selector to the component that enhances every match. */
const COMPONENTS: ReadonlyArray<readonly [string, ComponentConstructor]> = [
	['.dm-header', StickyHeader],
	['.dm-header .dm-nav', NavPill],
	['.dm-filters', SearchFilters],
	['.dm-switch', NavPill],
	['.dm-search-dialog', SearchDialog],
	['dmsi-search', StaticSearch],
	['.wp-block-darkmatter-next-contents', Contents],
	['.dm-prose .wp-block-code', CopyCode],
	['.dm-notfound__requested', RequestedPath],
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
