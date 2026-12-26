import { describe, expect, it } from 'vitest';
import { searchWords, splitMatches } from '../../assets/src/js/lib/highlight.ts';

describe('searchWords', () => {
	it('reads the words of the search from the query string', () => {
		expect(searchWords('?s=vulkan+engine')).toEqual(['vulkan', 'engine']);
		expect(searchWords('?q=ray')).toEqual(['ray']);
		expect(searchWords('?s=%20')).toEqual([]);
	});
});

describe('splitMatches', () => {
	it('marks every match, whatever its case', () => {
		expect(splitMatches('Vulkan and vulkan', ['vulkan'])).toEqual([
			{ text: 'Vulkan', hit: true },
			{ text: ' and ', hit: false },
			{ text: 'vulkan', hit: true },
		]);
	});

	it('treats the words as text, not as a pattern', () => {
		expect(splitMatches('a+b c', ['a+b'])).toEqual([
			{ text: 'a+b', hit: true },
			{ text: ' c', hit: false },
		]);
	});

	it('returns the text whole when there is nothing to match', () => {
		expect(splitMatches('Hello', [])).toEqual([{ text: 'Hello', hit: false }]);
	});
});
