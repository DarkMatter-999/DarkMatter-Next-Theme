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
