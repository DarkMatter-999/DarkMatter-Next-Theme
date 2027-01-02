import { describe, expect, it } from 'vitest';
import {
	categoryPostsUrl,
	categoryUrl,
	filterHref,
	indexHit,
	indexSearchUrl,
	isCurrentFilter,
	isSubtype,
	moveIndex,
	pageFilterHref,
	postHit,
	resultsUrl,
	searchUrl,
} from '../../assets/src/js/lib/search.ts';

describe('searchUrl', () => {
	it('builds a pretty-permalink URL with the query and subtype', () => {
		const url = new URL(searchUrl('http://site.test/wp-json/', 'vulkan', 'post'));
		expect(url.pathname).toBe('/wp-json/wp/v2/search');
		expect(url.searchParams.get('search')).toBe('vulkan');
		expect(url.searchParams.get('subtype')).toBe('post');
	});

	it('leaves out an empty query and the "any" subtype', () => {
		const url = new URL(searchUrl('http://site.test/wp-json', '', 'any'));
		expect(url.searchParams.has('search')).toBe(false);
		expect(url.searchParams.has('subtype')).toBe(false);
	});

	it('appends the route for plain permalinks', () => {
		const url = new URL(searchUrl('http://site.test/?rest_route=/', 'a', 'post'));
		expect(url.searchParams.get('rest_route')).toBe('/wp/v2/search');
	});
});

describe('category search', () => {
	it('treats post and any as post types and everything else as a category', () => {
		expect(isSubtype('any')).toBe(true);
		expect(isSubtype('post')).toBe(true);
		expect(isSubtype('projects')).toBe(false);
	});

	it('looks a category up by slug', () => {
		const url = new URL(categoryUrl('http://site.test/wp-json/', 'projects'));
		expect(url.pathname).toBe('/wp-json/wp/v2/categories');
		expect(url.searchParams.get('slug')).toBe('projects');
	});

	it('searches the posts of a category, including with plain permalinks', () => {
		const url = new URL(categoryPostsUrl('http://site.test/?rest_route=/', 'ray', 7));
		expect(url.searchParams.get('rest_route')).toBe('/wp/v2/posts');
		expect(url.searchParams.get('categories')).toBe('7');
		expect(url.searchParams.get('search')).toBe('ray');
	});

	it('shapes a post like a search hit', () => {
		expect(
			postHit({ title: { rendered: 'RayTracer' }, link: 'http://site.test/ray/' }, 'projects'),
		).toEqual({
			title: 'RayTracer',
			url: 'http://site.test/ray/',
			subtype: 'projects',
		});
	});
});

describe('moveIndex', () => {
	it('wraps in both directions', () => {
		expect(moveIndex(2, 1, 3)).toBe(0);
		expect(moveIndex(0, -1, 3)).toBe(2);
	});

	it('starts from the first or last item when nothing is highlighted', () => {
		expect(moveIndex(-1, 1, 3)).toBe(0);
		expect(moveIndex(-1, -1, 3)).toBe(2);
	});

	it('returns -1 for an empty list', () => {
		expect(moveIndex(0, 1, 0)).toBe(-1);
	});
});

describe('search filters', () => {
	it('adds the searched text to a filter link', () => {
		expect(filterHref('/?category_name=projects', '?s=vulkan')).toBe(
			'/?category_name=projects&s=vulkan',
		);
		expect(filterHref('/', '?s=vulkan&category_name=projects')).toBe('/?s=vulkan');
	});

	it('knows which filter is current', () => {
		expect(isCurrentFilter('/', '?s=a')).toBe(true);
		expect(isCurrentFilter('/?category_name=projects', '?s=a&category_name=projects')).toBe(true);
		expect(isCurrentFilter('/?category_name=projects', '?s=a')).toBe(false);
		expect(isCurrentFilter('/?post_type=post', '?s=a&post_type=post')).toBe(true);
		expect(isCurrentFilter('/?post_type=post', '?s=a&category_name=projects')).toBe(false);
		expect(isCurrentFilter('/', '?s=a&post_type=post')).toBe(false);
	});
});

describe('resultsUrl', () => {
	it('points the search form at its own results page', () => {
		expect(resultsUrl('http://site.test/search/', 'ray tracer')).toBe(
			'http://site.test/search/?s=ray+tracer',
		);
		expect(resultsUrl('http://site.test/?lang=en', 'a&b')).toBe(
			'http://site.test/?lang=en&s=a%26b',
		);
	});
});

describe('pageFilterHref', () => {
	it('keeps a filter link on the results page', () => {
		expect(pageFilterHref('/?post_type=post', '/search/', '?s=ray&category_name=projects')).toBe(
			'/search/?post_type=post&s=ray',
		);
		expect(pageFilterHref('/', '/search/', '?s=ray&post_type=post')).toBe('/search/?s=ray');
	});
});

describe('indexSearchUrl', () => {
	const read = (query, kind) =>
		new URL(indexSearchUrl('https://db.test', query, kind)).searchParams;

	it('asks for ranked matches of the start of every word, as the results page does', () => {
		const url = new URL(indexSearchUrl('https://db.test', 'little vulk!', 'any'));
		expect(url.pathname).toBe('/rest/v1/rpc/dm_si_search');
		expect(url.searchParams.get('query')).toBe('little:* & vulk:*');
		expect(url.searchParams.get('prefix')).toBe('true');
		expect(url.searchParams.has('order')).toBe(false);
	});

	it('hands punctuation over as typed', () => {
		const params = read('&?', 'any');
		expect(params.get('query')).toBe('&?');
		expect(params.get('prefix')).toBe('false');
	});

	it('lists the latest items when nothing is typed', () => {
		const params = read('', 'any');
		expect(params.has('query')).toBe(false);
		expect(params.get('order')).toBe('published_at.desc.nullslast');
		expect(params.get('limit')).toBe('6');
	});

	it('filters by post type or by category', () => {
		expect(read('a', 'post').get('post_type')).toBe('eq.post');
		expect(read('a', 'projects').get('categories')).toBe('cs.[{"slug":"projects"}]');
		expect(read('a', 'any').has('post_type')).toBe(false);
	});

	it('shapes a row like a search hit, keeping the category it was found under', () => {
		const row = { title: 'Engine', permalink: '/engine/', post_type: 'post' };
		expect(indexHit(row, 'any')).toEqual({ title: 'Engine', url: '/engine/', subtype: 'post' });
		expect(indexHit(row, 'projects').subtype).toBe('projects');
	});
});
