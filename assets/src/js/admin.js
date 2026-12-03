/**
 * Elementify Addons dashboard (Elementify Addons → Dashboard).
 *
 * Data comes from ElementifyAddons\Modules\Settings\Dashboard, as
 * `window.ElementifyAddonsLocalize.dashboard`. Styles are built separately
 * from assets/src/css/admin.css.
 */
import { createRoot } from '@wordpress/element';
import App from './admin/App';

document.addEventListener('DOMContentLoaded', () => {
	const localize = window.ElementifyAddonsLocalize || {};
	const target = document.getElementById(
		localize.root_id || 'elementify-addons-for-elementor'
	);

	if (target) {
		createRoot(target).render(<App data={localize.dashboard || {}} />);
	}
});
