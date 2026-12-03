/**
 * Settings: sections added by add-ons. Each key the PHP side sends
 * (Admin::get_settings_sections()) renders the component registered as
 * window.ElementifyAddons.settingsSections[ key ], with that key's data.
 */
import { getSettingsSections } from '../registry';

const Settings = ({ data, notify }) => {
	const components = getSettingsSections();

	return (
		<div className="eae-settings">
			{Object.keys(data.settings || {})
				.filter((key) => components[key])
				.map((key) => {
					const Section = components[key];
					return (
						<Section
							key={key}
							config={data.settings[key]}
							notify={notify}
						/>
					);
				})}
		</div>
	);
};

export default Settings;
