import { Button, Notice, RangeControl } from '@wordpress/components';
import { store as coreStore, useEntityRecord } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import type { CSSProperties } from 'react';
import { GLASS_CONTROLS, type GlassValues, mergeGlass, toControlValue, toToken } from './glass';

interface GlobalStyles {
	settings?: { custom?: { glass?: Partial<GlassValues> } & Record<string, unknown> };
}

interface GlobalStylesSelectors {
	__experimentalGetCurrentGlobalStylesId(): string | undefined;
	__experimentalGetCurrentThemeBaseGlobalStyles(): GlobalStyles | undefined;
}

/** Appearance > Glass effect: sliders and a live preview, saved with the site's Styles. */
export function GlassSettings() {
	const { id, base } = useSelect((select) => {
		const core = select(coreStore) as unknown as GlobalStylesSelectors;
		return {
			id: core.__experimentalGetCurrentGlobalStylesId(),
			base: core.__experimentalGetCurrentThemeBaseGlobalStyles(),
		};
	}, []);
	const { editedRecord, edit, save, hasEdits, isResolving } = useEntityRecord<GlobalStyles>(
		'root',
		'globalStyles',
		id ?? '',
	);

	const settings = editedRecord?.settings;
	const overrides = settings?.custom?.glass;
	const glass = mergeGlass(base?.settings?.custom?.glass, overrides);

	const update = (next: Partial<GlassValues> | undefined) => {
		const custom = { ...settings?.custom };
		if (next && Object.keys(next).length > 0) {
			custom.glass = next;
		} else {
			delete custom.glass;
		}
		edit({ settings: { ...settings, custom } });
	};

	const preview = {
		'--wp--custom--glass--blur': glass.blur,
		'--wp--custom--glass--saturation': glass.saturation,
	} as CSSProperties;

	return (
		<div className="dmn-glass">
			<h1>Glass effect</h1>
			<p>
				Blur and saturation for every glass surface on the site. Tint, sheen and shadow are edited
				in <a href="site-editor.php?p=%2Fstyles">Styles</a>.
			</p>
			{!id || isResolving ? (
				<p>Loading…</p>
			) : (
				<div className="dmn-glass__layout">
					<div className="dmn-glass__controls">
						{GLASS_CONTROLS.map((control) => (
							<RangeControl
								key={control.key}
								__nextHasNoMarginBottom
								label={control.label}
								help={control.help}
								min={control.min}
								max={control.max}
								step={control.step}
								value={toControlValue(glass[control.key], control.min)}
								onChange={(value?: number) => {
									if (value !== undefined) {
										update({ ...overrides, [control.key]: toToken(control, value) });
									}
								}}
							/>
						))}
						<div className="dmn-glass__actions">
							<Button variant="primary" disabled={!hasEdits} onClick={() => save()}>
								Save changes
							</Button>
							<Button variant="secondary" disabled={!overrides} onClick={() => update(undefined)}>
								Reset to theme defaults
							</Button>
						</div>
						{hasEdits && (
							<Notice status="warning" isDismissible={false}>
								You have unsaved changes.
							</Notice>
						)}
					</div>
					<div className="dmn-glass__stage" style={preview} aria-hidden="true">
						<span className="dmn-glass__eclipse" />
						<div className="dmn-glass__card">
							<p className="dmn-glass__title">Glass preview</p>
							<p>Everything behind this card is blurred as you drag the sliders.</p>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
