import { GlassSettings } from './GlassSettings';
import { StaticInteractivitySettings } from './StaticInteractivitySettings';

/** Appearance > Theme Settings: one section per theme feature. */
export function ThemeSettings({ staticInteractivity }: { staticInteractivity: boolean }) {
	return (
		<>
			<h1>Theme Settings</h1>
			<GlassSettings />
			<StaticInteractivitySettings available={staticInteractivity} />
		</>
	);
}
