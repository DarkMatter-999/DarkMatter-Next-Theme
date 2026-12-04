import { describe, expect, it } from 'vitest';
import { restingAxes, swellAxes } from '../../assets/src/js/components/GiantName';

describe('GiantName axes', () => {
	it('falls from bold to thin across the letters', () => {
		expect(restingAxes(0)).toEqual({ wght: 800, wdth: 100 });
		expect(restingAxes(10)).toEqual({ wght: 200, wdth: 75 });
	});

	it('peaks under the pointer and fades with distance', () => {
		expect(swellAxes(4, 4)).toEqual({ wght: 800, wdth: 100 });
		expect(swellAxes(5, 4).wght).toBe(610);
		expect(swellAxes(10, 0).wght).toBe(200);
	});
});
