/** One entry from the core `/wp/v2/search` endpoint. */
export interface SearchHit {
	title: string;
	url: string;
	subtype: string;
}

/** Results shown at once. */
export const RESULT_LIMIT = 6;

/** Subtypes served by core's search endpoint; any other chip is a category slug. */
const SEARCH_SUBTYPES = ['any', 'post'];

/** Whether a chip key names a post type (searched directly) rather than a category. */
export function isSubtype(key: string): boolean {
	return SEARCH_SUBTYPES.includes(key);
}

/**
 * Builds a REST URL for a route. Works with pretty permalinks and with the
 * `?rest_route=` form used by plain permalinks.
 *
 * @param restRoot REST root from the page's `api.w.org` link.
 * @param route    Route below the root, for example `wp/v2/search`.
 * @param params   Query parameters; empty values are left out.
 */
function restUrl(restRoot: string, route: string, params: Record<string, string>): string {
	const url = new URL(restRoot);
	const current = url.searchParams.get('rest_route');
	if (current === null) {
		url.pathname = `${url.pathname.replace(/\/?$/, '/')}${route}`;
	} else {
		url.searchParams.set('rest_route', `${current.replace(/\/?$/, '/')}${route}`);
	}
	for (const [name, value] of Object.entries(params)) {
		if (value) {
			url.searchParams.set(name, value);
		}
	}
	return url.toString();
}

/**
 * Builds a core REST search URL.
 *
 * @param restRoot REST root from the page's `api.w.org` link.
 * @param query    Search text; empty lists the latest items.
 * @param subtype  Post type to search, or `any` for all of them.
 */
export function searchUrl(restRoot: string, query: string, subtype: string): string {
	return restUrl(restRoot, 'wp/v2/search', {
		per_page: String(RESULT_LIMIT),
		_fields: 'title,url,subtype',
		search: query,
		subtype: subtype === 'any' ? '' : subtype,
	});
}

/**
 * The page listing every result of a search.
 *
 * @param action Where the search form submits to.
 * @param query  Search text.
 */
export function resultsUrl(action: string, query: string): string {
	const url = new URL(action);
	url.searchParams.set('s', query);
	return url.toString();
}

/** URL that looks a category up by slug (the posts endpoint only filters by id). */
export function categoryUrl(restRoot: string, slug: string): string {
	return restUrl(restRoot, 'wp/v2/categories', { slug, _fields: 'id' });
}

/** URL that searches the posts in one category. */
export function categoryPostsUrl(restRoot: string, query: string, categoryId: number): string {
	return restUrl(restRoot, 'wp/v2/posts', {
		per_page: String(RESULT_LIMIT),
		_fields: 'title,link',
		search: query,
		categories: String(categoryId),
	});
}

/** One entry from the posts endpoint. */
export interface PostEntry {
	title: { rendered: string };
	link: string;
}

/** Shapes a posts-endpoint entry like a search hit. */
export function postHit(post: PostEntry, kind: string): SearchHit {
	return { title: post.title.rendered, url: post.link, subtype: kind };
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

/**
 * A filter link pointed at the page being viewed, for a results page that does
 * not live at the home address.
 */
export function pageFilterHref(href: string, pathname: string, search: string): string {
	return `${pathname}${new URL(filterHref(href, search), 'http://dm.invalid').search}`;
}

/** Whether a filter link is the one for the current page's filter. */
export function isCurrentFilter(href: string, search: string): boolean {
	const own = new URL(href, 'http://dm.invalid').searchParams;
	const current = new URLSearchParams(search);
	return FILTER_KEYS.every((key) => (current.get(key) || null) === own.get(key));
}

/** A row of the Static Interactivity plugin's search index. */
export interface IndexEntry {
	title: string;
	permalink: string;
	post_type: string;
}

/**
 * Builds a search of the plugin's index, which works where there is no WordPress
 * to ask. Words are matched and ranked as on the plugin's results page.
 *
 * @param baseUrl Supabase project URL.
 * @param query   Search text; empty lists the latest items.
 * @param kind    A post type, `any`, or a category slug.
 */
export function indexSearchUrl(baseUrl: string, query: string, kind: string): string {
	const route = query ? 'rpc/dm_si_search' : 'search_index';
	const url = new URL(`${baseUrl}/rest/v1/${route}`);
	url.searchParams.set('select', 'title,permalink,post_type');
	url.searchParams.set('limit', String(RESULT_LIMIT));

	const words = query
		.replace(/[^\p{L}\p{N}\s]/gu, '')
		.split(/\s+/)
		.filter(Boolean);
	if (query) {
		url.searchParams.set('query', words.length ? words.map((w) => `${w}:*`).join(' & ') : query);
		url.searchParams.set('prefix', String(words.length > 0));
	} else {
		url.searchParams.set('order', 'published_at.desc.nullslast');
	}

	if (!isSubtype(kind)) {
		url.searchParams.set('categories', `cs.${JSON.stringify([{ slug: kind }])}`);
	} else if (kind !== 'any') {
		url.searchParams.set('post_type', `eq.${kind}`);
	}
	return url.toString();
}

/** Shapes an index row like a search hit. */
export function indexHit(row: IndexEntry, kind: string): SearchHit {
	return { title: row.title, url: row.permalink, subtype: isSubtype(kind) ? row.post_type : kind };
}
