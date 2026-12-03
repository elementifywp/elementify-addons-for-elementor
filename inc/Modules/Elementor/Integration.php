<?php
/**
 * Elementify Addons Integration Handler
 *
 * @package ElementifyAddons\Modules\Elementor
 * @since 1.0.0
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Elementor;

use ElementifyAddons\Contracts\Interfaces\Registrable;
use ElementifyAddons\Contracts\Traits\Legacy_Instance;
use ElementifyAddons\Modules\Settings\Widgets;
use ElementifyAddons\Utils;
use Elementor\Elements_Manager;
use Elementor\Widgets_Manager;
use Elementor\Controls_Manager;
use Elementor\Element_Base;

defined( 'ABSPATH' ) || exit; // Exit if accessed directly.

/**
 * Integration Handler
 *
 * Manages Elementor-specific integrations including widget categories and widgets registration.
 *
 * @since 1.0.0
 */
class Integration implements Registrable {
	use Legacy_Instance;

	/**
	 * {@inheritDoc}
	 */
	public function register_hooks(): void {
		add_action( 'elementor/elements/categories_registered', [ $this, 'register_widgets_category' ], 1 );
		add_action( 'elementor/widgets/register', [ $this, 'register_widgets' ] );

		// Add controls to sections, columns, and widgets in Advanced tab.
		add_action( 'elementor/element/column/section_advanced/after_section_end', [ $this, 'add_controls_section' ], 1 );
		add_action( 'elementor/element/section/section_advanced/after_section_end', [ $this, 'add_controls_section' ], 1 );
		add_action( 'elementor/element/common/_section_style/after_section_end', [ $this, 'add_controls_section' ], 1 );
		add_action( 'elementor/element/container/section_layout/after_section_end', [ $this, 'add_controls_section' ], 1 );

		// Add render attributes before rendering.
		add_action( 'elementor/frontend/before_render', [ $this, 'before_render' ], 1 );
	}

	/**
	 * Register Elementify widgets category.
	 *
	 * @since 1.0.0
	 * @param Elements_Manager $elements_manager Elementor elements manager.
	 * @return void
	 */
	public function register_widgets_category( Elements_Manager $elements_manager ): void {
		$elements_manager->add_category(
			'elementify-addons-for-elementor-category',
			[
				'title' => Utils::get_category(),
				'icon'  => 'fa fa-plug',
			]
		);
	}

	/**
	 * Register the Elementor widgets that are switched on in the settings.
	 *
	 * @since 1.0.0
	 * @param Widgets_Manager $widgets_manager Elementor widgets manager.
	 * @return void
	 */
	public function register_widgets( Widgets_Manager $widgets_manager ): void {
		$options = Utils::get_options();
		if ( ! is_array( $options ) ) {
			return;
		}

		foreach ( Widgets::get_classes() as $option => $class_name ) {
			// Skip if widget is disabled in options.
			if ( empty( $options[ $option ] ) ) {
				continue;
			}

			if ( ! class_exists( $class_name ) ) {
				if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
					error_log( 'Elementify Addons: widget class not found: ' . $class_name ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- Debug-only diagnostics.
				}
				continue;
			}

			$widgets_manager->register( new $class_name() );
		}
	}

	/**
	 * Add controls to sections, columns, and widgets in Advanced tab.
	 *
	 * @since 1.0.0
	 * @param Element_Base $element Element instance.
	 * @return void
	 */
	public function add_controls_section( $element ): void {
		$element->start_controls_section(
			'elementify_wrapper_link',
			[
				'label' => esc_html__( 'Wrapper Link', 'elementify-addons-for-elementor' ),
				'tab'   => Controls_Manager::TAB_ADVANCED,
			]
		);

		$element->add_control(
			'elementify_wrapper_link_url',
			[
				'label'       => esc_html__( 'Link', 'elementify-addons-for-elementor' ),
				'type'        => Controls_Manager::URL,
				'dynamic'     => [
					'active' => true,
				],
				'placeholder' => 'https://example.com',
				'description' => esc_html__( 'Add a link to make the entire element clickable.', 'elementify-addons-for-elementor' ),
			]
		);

		$element->add_control(
			'elementify_wrapper_link_cursor',
			[
				'label'        => esc_html__( 'Pointer Cursor', 'elementify-addons-for-elementor' ),
				'type'         => Controls_Manager::SWITCHER,
				'default'      => 'yes',
				'return_value' => 'yes',
				'description'  => esc_html__( 'Show pointer cursor when hovering over the element.', 'elementify-addons-for-elementor' ),
			]
		);

		$element->end_controls_section();
	}

	/**
	 * Add wrapper link attributes before element render.
	 *
	 * @since 1.0.0
	 * @param Element_Base $element Element instance.
	 * @return void
	 */
	public function before_render( Element_Base $element ): void {
		$settings = $element->get_settings_for_display();

		if ( ! empty( $settings['elementify_wrapper_link_url']['url'] ) ) {
			$url = $settings['elementify_wrapper_link_url'];

			// Validate URL.
			if ( empty( $url['url'] ) ) {
				return;
			}

			// Add wrapper link attributes.
			$element->add_render_attribute(
				'_wrapper',
				[
					'data-elementify-wrapper-link' => wp_json_encode( $url ),
				]
			);

			// Add cursor class if enabled.
			if ( ! empty( $settings['elementify_wrapper_link_cursor'] ) && 'yes' === $settings['elementify_wrapper_link_cursor'] ) {
				$element->add_render_attribute( '_wrapper', 'class', 'elementify-wrapper-link-cursor' );
			}
		}
	}
}
