import { describe, expect, it } from 'vitest';
import { currentIndex } from '../../assets/src/js/lib/contents.ts';

describe('currentIndex', () => {
	it('is the first heading until one has reached the offset', () => {
		expect(currentIndex([400, 900, 1500], 220)).toBe(0);
	});

	it('is the last heading above the offset', () => {
		expect(currentIndex([-800, 100, 600], 220)).toBe(1);
		expect(currentIndex([-1200, -600, 200], 220)).toBe(2);
	});

	it('handles an empty list', () => {
		expect(currentIndex([], 220)).toBe(0);
	});
});
