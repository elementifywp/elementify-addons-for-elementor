/**
 * Home: welcome, how to use the widgets, and community / support links
 * (from the `elementify_addons_for_elementor_white_label_options` filter).
 */
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { Dashicon } from '@wordpress/components';
import Card from '../components/Card';

const WELCOME_KEY = 'eae-dashboard-welcome-dismissed';

const isDismissed = () => {
	try {
		return '1' === window.localStorage.getItem(WELCOME_KEY);
	} catch (error) {
		return false;
	}
};

const Hero = ({ data, goTo }) => {
	const widgets = data.widgets || [];
	const active = widgets.filter((widget) => widget.enabled).length;
	const [dismissed, setDismissed] = useState(isDismissed);

	const dismiss = () => {
		setDismissed(true);
		try {
			window.localStorage.setItem(WELCOME_KEY, '1');
		} catch (error) {
			// Private mode: dismissed for this page view only.
		}
	};

	return (
		<section className="eae-hero" aria-labelledby="eae-hero-title">
			<p className="eae-eyebrow">
				{__('Welcome', 'elementify-addons-for-elementor')}
			</p>
			<h2 id="eae-hero-title" className="eae-hero-title">
				{sprintf(
					/* translators: %s: plugin name. */
					__(
						'Build faster with %s',
						'elementify-addons-for-elementor'
					),
					data.product?.name || ''
				)}
			</h2>
			{data.welcome && !dismissed && (
				<p className="eae-hero-text">
					{data.welcome}{' '}
					<button
						type="button"
						className="eae-link"
						onClick={dismiss}
					>
						{__('Dismiss', 'elementify-addons-for-elementor')}
					</button>
				</p>
			)}
			<div className="eae-hero-actions">
				<button
					type="button"
					className="eae-btn eae-btn-primary"
					onClick={() => goTo('widgets')}
				>
					<Dashicon icon="screenoptions" />
					{sprintf(
						/* translators: 1: active widgets, 2: total widgets. */
						__(
							'Manage widgets (%1$d/%2$d active)',
							'elementify-addons-for-elementor'
						),
						active,
						widgets.length
					)}
				</button>
				{data.product?.newPageUrl && (
					<a
						className="eae-btn eae-btn-ghost"
						href={data.product.newPageUrl}
					>
						<Dashicon icon="edit-page" />
						{__('Build a Page', 'elementify-addons-for-elementor')}
					</a>
				)}
			</div>
		</section>
	);
};

const STEPS = [
	{
		title: __(
			'Open the Elementor editor',
			'elementify-addons-for-elementor'
		),
		text: __(
			'Edit a page or post with Elementor, from “Edit with Elementor” in your dashboard.',
			'elementify-addons-for-elementor'
		),
	},
	{
		title: __('Find the widgets', 'elementify-addons-for-elementor'),
		text: __(
			'In the Elementor panel, search for a widget or open the Elementify Addons category.',
			'elementify-addons-for-elementor'
		),
	},
	{
		title: __('Add a widget', 'elementify-addons-for-elementor'),
		text: __(
			'Drag it into a section or column, or click “+” in a section and pick it from the list.',
			'elementify-addons-for-elementor'
		),
	},
	{
		title: __('Customize it', 'elementify-addons-for-elementor'),
		text: __(
			'Set its content in the Content tab, colors and typography in Style, and motion, spacing and custom CSS in Advanced.',
			'elementify-addons-for-elementor'
		),
	},
];

const HowTo = () => (
	<Card
		title={__('How to use the widgets', 'elementify-addons-for-elementor')}
		className="eae-howto"
	>
		<ol className="eae-steps">
			{STEPS.map((step, index) => (
				<li key={step.title}>
					<span className="eae-step-number" aria-hidden="true">
						{index + 1}
					</span>
					<div>
						<h3 className="eae-step-title">{step.title}</h3>
						<p>{step.text}</p>
					</div>
				</li>
			))}
		</ol>
	</Card>
);

const Resources = ({ items }) => {
	if (!items?.length) {
		return null;
	}

	return (
		<section aria-labelledby="eae-resources-title">
			<div className="eae-section-head">
				<h2 id="eae-resources-title" className="eae-section-title">
					{__('Resources', 'elementify-addons-for-elementor')}
				</h2>
			</div>
			<ul className="eae-resources">
				{items.map((item) => (
					<li key={item.title}>
						<Card as="div" className="eae-resource">
							<div className="eae-resource-head">
								{item.icon && (
									// Sanitized server-side (wp_kses, SVG elements only).
									<span
										className="eae-icon-tile"
										aria-hidden="true"
										dangerouslySetInnerHTML={{
											__html: item.icon,
										}}
									/>
								)}
								<h3 className="eae-card-title">{item.title}</h3>
							</div>
							{item.text && (
								<p className="eae-card-desc">{item.text}</p>
							)}
							{item.links.map((link) => (
								<a
									key={link.url}
									className="eae-link"
									href={link.url}
									target="_blank"
									rel="noreferrer"
								>
									{link.title}
									<span className="screen-reader-text">
										{__(
											'(opens in a new tab)',
											'elementify-addons-for-elementor'
										)}
									</span>
									<Dashicon icon="arrow-right-alt2" />
								</a>
							))}
						</Card>
					</li>
				))}
			</ul>
		</section>
	);
};

const Home = ({ data, goTo }) => (
	<div className="eae-home">
		<div className="eae-home-top">
			<Hero data={data} goTo={goTo} />
			<HowTo />
		</div>
		<Resources items={data.resources} />
	</div>
);

export default Home;
