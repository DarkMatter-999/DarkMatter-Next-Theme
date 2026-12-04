/** The glass values this page edits, as stored in `settings.custom.glass`. */
export interface GlassValues {
	blur: string;
	saturation: string;
}

export interface GlassControl {
	key: keyof GlassValues;
	label: string;
	help: string;
	unit: 'px' | '%';
	min: number;
	max: number;
	step: number;
}

export const GLASS_CONTROLS: readonly GlassControl[] = [
	{
		key: 'blur',
		label: 'Blur',
		help: 'How much the background behind glass is blurred.',
		unit: 'px',
		min: 0,
		max: 40,
		step: 1,
	},
	{
		key: 'saturation',
		label: 'Saturation',
		help: 'How vivid the blurred colours behind glass look.',
		unit: '%',
		min: 100,
		max: 300,
		step: 10,
	},
];

/** Reads a stored token such as "18px" as a slider value. */
export function toControlValue(token: string | undefined, fallback: number): number {
	const value = Number.parseFloat(token ?? '');
	return Number.isNaN(value) ? fallback : value;
}

/** Writes a slider value back as a token such as "18px". */
export function toToken(control: GlassControl, value: number): string {
	return `${value}${control.unit}`;
}

/** Returns the saved overrides on top of the theme defaults. */
export function mergeGlass(
	defaults: Partial<GlassValues> | undefined,
	overrides: Partial<GlassValues> | undefined,
): Partial<GlassValues> {
	return { ...defaults, ...overrides };
}
