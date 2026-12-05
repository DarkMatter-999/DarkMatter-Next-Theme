import { filterHref, isCurrentFilter } from '../lib/search';
import { Component } from './Component';

/**
 * The All / Blog / Projects links on the search results page. They are plain
 * links to `?post_type=post` and `?category_name=projects`; this adds the
 * searched text to each one and marks the current filter, so a visitor never
 * loses their search by switching.
 */
export class SearchFilters extends Component {
	init(): void {
		for (const link of this.root.querySelectorAll<HTMLAnchorElement>('a[href]')) {
			const href = link.getAttribute('href') ?? '';
			if (isCurrentFilter(href, window.location.search)) {
				link.setAttribute('aria-current', 'page');
			} else {
				link.removeAttribute('aria-current');
			}
			link.setAttribute('href', filterHref(href, window.location.search));
		}
	}
}
