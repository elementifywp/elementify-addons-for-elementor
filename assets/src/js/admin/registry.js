/**
 * Public extension point for add-ons: `window.ElementifyAddons`.
 *
 * - settingsSections: { key: Component } rendered on the Settings tab
 *   (see Admin::get_settings_sections()).
 * - components: the dashboard's building blocks, so sections match it.
 */
import Card from './components/Card';
import Switch from './components/Switch';

window.ElementifyAddons = window.ElementifyAddons || {};
window.ElementifyAddons.settingsSections =
	window.ElementifyAddons.settingsSections || {};
window.ElementifyAddons.components = { Card, Switch };

/**
 * Registered settings section components.
 *
 * @return {Object} Section key => component.
 */
export const getSettingsSections = () =>
	window.ElementifyAddons.settingsSections || {};

/**
 * Whether the Settings tab has a section to show.
 *
 * @param {Object} data Dashboard data.
 * @return {boolean} True when at least one section has a component.
 */
export const hasSettings = (data) =>
	Object.keys(data.settings || {}).some((key) => getSettingsSections()[key]);
