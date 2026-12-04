import { describe, expect, it } from 'vitest';
import { moveIndex, searchUrl } from '../../assets/src/js/lib/search.ts';

describe('searchUrl', () => {
	it('builds a pretty-permalink URL with the query and subtype', () => {
		const url = new URL(searchUrl('http://site.test/wp-json/', 'vulkan', 'dm_project'));
		expect(url.pathname).toBe('/wp-json/wp/v2/search');
		expect(url.searchParams.get('search')).toBe('vulkan');
		expect(url.searchParams.get('subtype')).toBe('dm_project');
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
