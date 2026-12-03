<?php
/**
 * Registry of the plugin's Elementor widgets.
 *
 * @package ElementifyAddons\Modules\Settings
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Settings;

use ElementifyAddons\Modules\Elementor\Widgets as W;

/**
 * The widgets that can be switched on and off from the dashboard.
 *
 * Each widget is one boolean in the `elementify-addons-for-elementor`
 * option, keyed as below (the keys are stored in the database: never
 * rename one without a migration). Integration registers the switched-on
 * widgets with Elementor; the dashboard lists them from get_widgets().
 */
final class Widgets {

	/**
	 * Option key => widget class, icon and default. In registration order.
	 * Kept free of translations, so it is safe to read before `init`.
	 *
	 * @var array<string, array{class: class-string<\Elementor\Widget_Base>, icon: string, default: bool}>
	 */
	private const DEFINITIONS = [
		'animated_text' => [
			'class'   => W\AnimatedText::class,
			'icon'    => 'eae-icon-animated-text',
			'default' => true,
		],
		'form_styler'   => [
			'class'   => W\FormStyler::class,
			'icon'    => 'eae-icon-form-styler',
			'default' => true,
		],
		'logos'         => [
			'class'   => W\Logos::class,
			'icon'    => 'eae-icon-logo-carousel',
			'default' => true,
		],
		'portfolio'     => [
			'class'   => W\Portfolio::class,
			'icon'    => 'eae-icon-portfolio',
			'default' => true,
		],
		'tabs'          => [
			'class'   => W\Tabs::class,
			'icon'    => 'eae-icon-tabs',
			'default' => true,
		],
		'testimonials'  => [
			'class'   => W\Testimonials::class,
			'icon'    => 'eae-icon-testimonials',
			'default' => true,
		],
	];

	/**
	 * Widget definitions, without labels.
	 *
	 * @return array<string, array{class: class-string<\Elementor\Widget_Base>, icon: string, default: bool}>
	 */
	public static function definitions(): array {
		return self::DEFINITIONS;
	}

	/**
	 * Widget class of each option key, in registration order.
	 *
	 * @return array<string, class-string<\Elementor\Widget_Base>>
	 */
	public static function get_classes(): array {
		return array_map( static fn( array $definition ): string => $definition['class'], self::DEFINITIONS );
	}

	/**
	 * Widgets with their labels and descriptions, for the dashboard and the
	 * settings schema. Call on or after `init` (it translates).
	 *
	 * @return array<string, array{label: string, description: string, icon: string, default: bool}>
	 */
	public static function get_widgets(): array {
		$text = [
			'animated_text' => [
				__( 'Animated Text', 'elementify-addons-for-elementor' ),
				__( 'Headings with typed, rotating or highlighted words.', 'elementify-addons-for-elementor' ),
			],
			'form_styler'   => [
				__( 'Form Styler', 'elementify-addons-for-elementor' ),
				__( 'Style Contact Form 7, WPForms, Ninja Forms and Mailchimp forms.', 'elementify-addons-for-elementor' ),
			],
			'logos'         => [
				__( 'Logos Carousel', 'elementify-addons-for-elementor' ),
				__( 'Client and brand logos in a grid or carousel.', 'elementify-addons-for-elementor' ),
			],
			'portfolio'     => [
				__( 'Portfolio', 'elementify-addons-for-elementor' ),
				__( 'Filterable portfolio grid with masonry layouts.', 'elementify-addons-for-elementor' ),
			],
			'tabs'          => [
				__( 'Tabs', 'elementify-addons-for-elementor' ),
				__( 'Horizontal or vertical tabs with text or saved templates.', 'elementify-addons-for-elementor' ),
			],
			'testimonials'  => [
				__( 'Testimonials', 'elementify-addons-for-elementor' ),
				__( 'Customer reviews and quotes with ratings.', 'elementify-addons-for-elementor' ),
			],
		];

		$widgets = [];
		foreach ( self::DEFINITIONS as $key => $definition ) {
			$widgets[ $key ] = [
				'label'       => $text[ $key ][0],
				'description' => $text[ $key ][1],
				'icon'        => $definition['icon'],
				'default'     => $definition['default'],
			];
		}

		return $widgets;
	}
}
