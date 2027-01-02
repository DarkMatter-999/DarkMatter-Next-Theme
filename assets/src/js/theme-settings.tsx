import { createRoot } from '@wordpress/element';
import { ThemeSettings } from './theme-settings/ThemeSettings';

const root = document.getElementById('dmn-theme-settings');
if (root) {
	// Set by PHP when the plugin is active.
	const staticInteractivity = root.dataset.staticInteractivity === '1';
	createRoot(root).render(<ThemeSettings staticInteractivity={staticInteractivity} />);
}
