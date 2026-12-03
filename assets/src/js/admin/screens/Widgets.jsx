/**
 * Widgets: switch the plugin's Elementor widgets on and off. Each change
 * is saved straight away through the plugin's settings endpoint
 * (option `elementify-addons-for-elementor`).
 */
import apiFetch from '@wordpress/api-fetch';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import Switch from '../components/Switch';

const Widgets = ({ data, notify }) => {
	const [widgets, setWidgets] = useState(data.widgets || []);
	const [saving, setSaving] = useState(false);
	const canManage = !!data.caps?.manageOptions;

	/**
	 * Save some widget states; roll back on failure.
	 *
	 * @param {Object} changes Widget id => enabled.
	 * @param {string} message Toast shown on success.
	 */
	const save = (changes, message) => {
		const previous = widgets;

		setWidgets(
			widgets.map((widget) =>
				widget.id in changes
					? { ...widget, enabled: changes[widget.id] }
					: widget
			)
		);
		setSaving(true);

		apiFetch({ path: data.restPath, method: 'POST', data: changes })
			.then((saved) => {
				setWidgets((current) =>
					current.map((widget) => ({
						...widget,
						enabled: !!saved?.[widget.id],
					}))
				);
				notify(message);
			})
			.catch((error) => {
				setWidgets(previous);
				notify(
					error?.message ||
						__(
							'Could not save. Please try again.',
							'elementify-addons-for-elementor'
						),
					'error'
				);
			})
			.finally(() => setSaving(false));
	};

	const toggle = (widget, enabled) =>
		save(
			{ [widget.id]: enabled },
			enabled
				? sprintf(
						/* translators: %s: widget name. */
						__('%s turned on.', 'elementify-addons-for-elementor'),
						widget.label
					)
				: sprintf(
						/* translators: %s: widget name. */
						__('%s turned off.', 'elementify-addons-for-elementor'),
						widget.label
					)
		);

	const setAll = (enabled) =>
		save(
			Object.fromEntries(widgets.map((widget) => [widget.id, enabled])),
			enabled
				? __(
						'All widgets turned on.',
						'elementify-addons-for-elementor'
					)
				: __(
						'All widgets turned off.',
						'elementify-addons-for-elementor'
					)
		);

	const activeCount = widgets.filter((widget) => widget.enabled).length;

	return (
		<div className="eae-widgets">
			<div className="eae-section-head eae-section-head-row">
				<div>
					<h2 className="eae-section-title">
						{__('Widgets', 'elementify-addons-for-elementor')}
					</h2>
					<p className="eae-section-desc">
						{__(
							'Turn off the widgets you don’t use to remove them from the Elementor panel.',
							'elementify-addons-for-elementor'
						)}
					</p>
				</div>
				<div className="eae-dash-actions">
					<span className="eae-pill">
						{sprintf(
							/* translators: 1: active widgets, 2: total widgets. */
							__(
								'%1$d of %2$d active',
								'elementify-addons-for-elementor'
							),
							activeCount,
							widgets.length
						)}
					</span>
					{canManage && (
						<button
							type="button"
							className="eae-btn eae-btn-ghost eae-btn-sm"
							disabled={saving}
							onClick={() =>
								setAll(activeCount !== widgets.length)
							}
						>
							{activeCount === widgets.length
								? __(
										'Turn all off',
										'elementify-addons-for-elementor'
									)
								: __(
										'Turn all on',
										'elementify-addons-for-elementor'
									)}
						</button>
					)}
				</div>
			</div>

			<ul className="eae-module-grid">
				{widgets.map((widget) => (
					<li
						key={widget.id}
						className={`eae-module ${widget.enabled ? 'is-on' : 'is-off'}`}
					>
						<div className="eae-module-top">
							<span className="eae-icon-tile" aria-hidden="true">
								<i className={widget.icon} />
							</span>
							<Switch
								checked={widget.enabled}
								disabled={!canManage || saving}
								label={widget.label}
								onChange={(enabled) => toggle(widget, enabled)}
							/>
						</div>
						<h3 className="eae-module-title">{widget.label}</h3>
						<p className="eae-module-desc">{widget.description}</p>
						<div className="eae-module-foot">
							<span
								className={`eae-status ${widget.enabled ? 'is-active' : ''}`}
							>
								{widget.enabled
									? __(
											'Active',
											'elementify-addons-for-elementor'
										)
									: __(
											'Inactive',
											'elementify-addons-for-elementor'
										)}
							</span>
						</div>
					</li>
				))}
			</ul>
		</div>
	);
};

export default Widgets;
