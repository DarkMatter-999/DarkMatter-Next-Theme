/** One entry from the core `/wp/v2/search` endpoint. */
export interface SearchHit {
	title: string;
	url: string;
	subtype: string;
}

/** Results shown at once. */
export const RESULT_LIMIT = 6;

/**
 * Builds a core REST search URL. Works with pretty permalinks and with the
 * `?rest_route=` form used by plain permalinks.
 *
 * @param restRoot REST root from the page's `api.w.org` link.
 * @param query    Search text; empty lists the latest items.
 * @param subtype  Post type to search, or `any` for all of them.
 */
export function searchUrl(restRoot: string, query: string, subtype: string): string {
	const url = new URL(restRoot);
	const route = url.searchParams.get('rest_route');
	if (route === null) {
		url.pathname = `${url.pathname.replace(/\/?$/, '/')}wp/v2/search`;
	} else {
		url.searchParams.set('rest_route', `${route.replace(/\/?$/, '/')}wp/v2/search`);
	}
	url.searchParams.set('per_page', String(RESULT_LIMIT));
	url.searchParams.set('_fields', 'title,url,subtype');
	if (query) {
		url.searchParams.set('search', query);
	}
	if (subtype !== 'any') {
		url.searchParams.set('subtype', subtype);
	}
	return url.toString();
}

/**
 * Moves the highlighted result one step, wrapping at both ends.
 *
 * @param current Index now highlighted, or -1 for none.
 * @param step    1 for down, -1 for up.
 * @param length  Number of results.
 * @returns The new index, or -1 when there are no results.
 */
export function moveIndex(current: number, step: 1 | -1, length: number): number {
	if (length === 0) {
		return -1;
	}
	if (current < 0) {
		return step > 0 ? 0 : length - 1;
	}
	return (current + step + length) % length;
}

/** Query variables that make a filter link what it is. */
const FILTER_KEYS = ['category_name', 'post_type'] as const;

/**
 * Keeps the searched text when moving between the search filters. Each filter
 * link carries only its own filter (`post_type` or `category_name`); this adds
 * the current `s`.
 *
 * @param href   The filter link as written in the template.
 * @param search The current page's query string.
 */
export function filterHref(href: string, search: string): string {
	const url = new URL(href, 'http://dm.invalid');
	const term = new URLSearchParams(search).get('s');
	url.searchParams.set('s', term ?? '');
	return `${url.pathname}${url.search}`;
}

/** Whether a filter link is the one for the current page's filter. */
export function isCurrentFilter(href: string, search: string): boolean {
	const own = new URL(href, 'http://dm.invalid').searchParams;
	const current = new URLSearchParams(search);
	return FILTER_KEYS.every((key) => (current.get(key) || null) === own.get(key));
}
