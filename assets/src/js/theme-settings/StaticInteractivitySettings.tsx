import { Button, ToggleControl } from '@wordpress/components';
import { store as coreStore, useEntityProp } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';

const OPTION = 'darkmatter_next_static_interactivity';

/** Static Interactivity section: the opt-in, usable only while the plugin is active. */
export function StaticInteractivitySettings({ available }: { available: boolean }) {
	const [enabled, setEnabled] = useEntityProp('root', 'site', OPTION);
	const { hasEdits, isSaving } = useSelect((select) => {
		const core = select(coreStore);
		return {
			hasEdits: core.hasEditsForEntityRecord('root', 'site'),
			isSaving: core.isSavingEntityRecord('root', 'site'),
		};
	}, []);
	const { saveEditedEntityRecord } = useDispatch(coreStore);

	return (
		<div className="dmn-settings__section">
			<h2>Static Interactivity</h2>
			<ToggleControl
				__nextHasNoMarginBottom
				label="Use this theme's look for static search and comments"
				help={
					available
						? 'Applies to the results and comments the Static Interactivity plugin loads.'
						: 'Install and activate the Static Interactivity plugin to use this.'
				}
				checked={available && Boolean(enabled)}
				disabled={!available || enabled === undefined}
				onChange={setEnabled}
			/>
			<Button
				variant="primary"
				disabled={!available || !hasEdits}
				isBusy={isSaving}
				onClick={() => saveEditedEntityRecord('root', 'site', undefined, {})}
			>
				Save changes
			</Button>
		</div>
	);
}
