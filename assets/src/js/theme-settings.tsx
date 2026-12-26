import { createRoot } from '@wordpress/element';
import { ThemeSettings } from './theme-settings/ThemeSettings';

const root = document.getElementById('dmn-theme-settings');
if (root) {
	createRoot(root).render(<ThemeSettings />);
}
