import { createRoot } from '@wordpress/element';
import { GlassSettings } from './glass-settings/GlassSettings';

const root = document.getElementById('dmn-glass-settings');
if (root) {
	createRoot(root).render(<GlassSettings />);
}
