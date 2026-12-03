<?php
/**
 * Logos Widget.
 *
 * @package ElementifyAddons\Modules\Elementor\Widgets
 * @since 1.0.0
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Elementor\Widgets;

use Elementor\Widget_Base;
use Elementor\Controls_Manager;
use Elementor\Repeater;
use Elementor\Utils;
use Elementor\Group_Control_Background;
use Elementor\Group_Control_Border;
use Elementor\Group_Control_Box_Shadow;
use Elementor\Group_Control_Image_Size;
use Elementor\Group_Control_Typography;

defined( 'ABSPATH' ) || exit; // Exit if accessed directly.

/**
 * Logos Widget
 *
 * @since 1.0.0
 */
class Logos extends Widget_Base {

	/**
	 * Get widget name.
	 *
	 * @since 1.0.0
	 * @return string Widget name.
	 */
	public function get_name(): string {
		return 'eae-logos';
	}

	/**
	 * Get widget title.
	 *
	 * @since 1.0.0
	 * @return string Widget title.
	 */
	public function get_title(): string {
		return esc_html__( 'Logos Carousel', 'elementify-addons-for-elementor' );
	}

	/**
	 * Get widget icon.
	 *
	 * @since 1.0.0
	 * @return string Widget icon.
	 */
	public function get_icon(): string {
		return 'eae-icon-logo-carousel';
	}

	/**
	 * Get widget categories.
	 *
	 * @since 1.0.0
	 * @return array<mixed> Widget categories.
	 */
	public function get_categories(): array {
		return [ 'elementify-addons-for-elementor-category' ];
	}

	/**
	 * Get style dependencies.
	 *
	 * @since 1.0.0
	 * @return array<mixed> CSS style handles.
	 */
	public function get_style_depends(): array {
		return [ 'elementify-addons-for-elementor-widget-logos-carousel' ];
	}

	/**
	 * Get script dependencies.
	 *
	 * @since 1.0.0
	 * @return array<mixed> Script dependencies.
	 */
	public function get_script_depends(): array {
		return [ 'elementify-addons-for-elementor-widget-logos-carousel' ];
	}

	/**
	 * Get widget keywords.
	 *
	 * @since 1.0.0
	 * @return array<mixed> Widget keywords.
	 */
	public function get_keywords(): array {
		return [ 'elementify', 'logos', 'carousel', 'brands', 'clients' ];
	}

	/**
	 * Register all widget controls.
	 *
	 * @since 1.0.0
	 */
	protected function register_controls(): void {
		$this->register_content_controls();
		$this->register_style_controls();
	}

	/**
	 * Register content controls.
	 *
	 * @since 1.0.0
	 */
	protected function register_content_controls(): void {
		$this->start_controls_section(
			'content_section',
			[
				'label' => esc_html__( 'Content', 'elementify-addons-for-elementor' ),
				'tab'   => Controls_Manager::TAB_CONTENT,
			]
		);

		$repeater = new Repeater();

		$repeater->add_control(
			'logo_title',
			[
				'label'       => esc_html__( 'Title', 'elementify-addons-for-elementor' ),
				'type'        => Controls_Manager::TEXT,
				'default'     => esc_html__( 'Logo', 'elementify-addons-for-elementor' ),
				'dynamic'     => [ 'active' => true ],
				'label_block' => true,
			]
		);

		$repeater->add_control(
			'logo_image',
			[
				'label'       => esc_html__( 'Image', 'elementify-addons-for-elementor' ),
				'type'        => Controls_Manager::MEDIA,
				'default'     => [
					'url' => Utils::get_placeholder_image_src(),
				],
				'dynamic'     => [ 'active' => true ],
				'label_block' => true,
			]
		);

		$repeater->add_control(
			'logo_link',
			[
				'label'       => esc_html__( 'Link', 'elementify-addons-for-elementor' ),
				'type'        => Controls_Manager::URL,
				'placeholder' => esc_html__( 'https://your-link.com', 'elementify-addons-for-elementor' ),
				'dynamic'     => [ 'active' => true ],
				'default'     => [
					'url'         => '',
					'is_external' => false,
					'nofollow'    => false,
				],
			]
		);

		$this->add_control(
			'logos_list',
			[
				'label'       => esc_html__( 'Logos', 'elementify-addons-for-elementor' ),
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $repeater->get_controls(),
				'default'     => [
					[ 'logo_title' => esc_html__( 'Logo 1', 'elementify-addons-for-elementor' ) ],
					[ 'logo_title' => esc_html__( 'Logo 2', 'elementify-addons-for-elementor' ) ],
					[ 'logo_title' => esc_html__( 'Logo 3', 'elementify-addons-for-elementor' ) ],
				],
				'title_field' => '{{{ logo_title }}}',
			]
		);

		$this->add_control(
			'layout',
			[
				'label'     => esc_html__( 'Layout', 'elementify-addons-for-elementor' ),
				'type'      => Controls_Manager::SELECT,
				'default'   => 'marquee',
				'options'   => [
					'marquee' => esc_html__( 'Scrolling', 'elementify-addons-for-elementor' ),
					'grid'    => esc_html__( 'Grid', 'elementify-addons-for-elementor' ),
				],
				'separator' => 'before',
			]
		);

		$this->add_responsive_control(
			'columns',
			[
				'label'           => esc_html__( 'Columns', 'elementify-addons-for-elementor' ),
				'type'            => Controls_Manager::NUMBER,
				'min'             => 1,
				'max'             => 8,
				'desktop_default' => 4,
				'tablet_default'  => 3,
				'mobile_default'  => 2,
				'condition'       => [ 'layout' => 'grid' ],
				'selectors'       => [
					'{{WRAPPER}} .eae-logos' => '--eae-logo-columns: {{VALUE}};',
				],
			]
		);

		$this->add_responsive_control(
			'logo_gap',
			[
				'label'      => esc_html__( 'Gap', 'elementify-addons-for-elementor' ),
				'type'       => Controls_Manager::SLIDER,
				'size_units' => [ 'px', 'em', 'rem' ],
				'range'      => [
					'px' => [
						'min' => 0,
						'max' => 100,
					],
				],
				'selectors'  => [
					'{{WRAPPER}} .eae-logos' => '--eae-logo-gap: {{SIZE}}{{UNIT}};',
				],
			]
		);

		$this->add_group_control(
			Group_Control_Image_Size::get_type(),
			[
				'name'      => 'logo_thumbnail',
				'default'   => 'full',
				'separator' => 'before',
			]
		);

		$this->add_control(
			'show_caption',
			[
				'label'       => esc_html__( 'Show Title', 'elementify-addons-for-elementor' ),
				'type'        => Controls_Manager::SWITCHER,
				'description' => esc_html__( 'Show each logo\'s title below it.', 'elementify-addons-for-elementor' ),
			]
		);

		$this->add_control(
			'direction',
			[
				'label'     => esc_html__( 'Scroll Direction', 'elementify-addons-for-elementor' ),
				'type'      => Controls_Manager::SELECT,
				'default'   => 'left',
				'options'   => [
					'left'  => esc_html__( 'Left', 'elementify-addons-for-elementor' ),
					'right' => esc_html__( 'Right', 'elementify-addons-for-elementor' ),
				],
				'separator' => 'before',
				'condition' => [ 'layout' => 'marquee' ],
			]
		);

		$this->add_control(
			'scroll_speed',
			[
				'label'     => esc_html__( 'Scroll Speed (seconds)', 'elementify-addons-for-elementor' ),
				'type'      => Controls_Manager::NUMBER,
				'default'   => 40,
				'min'       => 5,
				'max'       => 100,
				'condition' => [ 'layout' => 'marquee' ],
				'selectors' => [
					'{{WRAPPER}} .eae-logo-scroller' => '--animation-duration: {{VALUE}}s;',
				],
			]
		);

		$this->add_responsive_control(
			'logo_width',
			[
				'label'      => esc_html__( 'Logo Width', 'elementify-addons-for-elementor' ),
				'type'       => Controls_Manager::SLIDER,
				'size_units' => [ 'px', '%' ],
				'range'      => [
					'px' => [
						'min' => 50,
						'max' => 500,
					],
					'%'  => [
						'min' => 5,
						'max' => 100,
					],
				],
				'default'    => [
					'unit' => 'px',
					'size' => 200,
				],
				'condition'  => [ 'layout' => 'marquee' ],
				'selectors'  => [
					'{{WRAPPER}} .eae-logo-item' => 'width: {{SIZE}}{{UNIT}};',
				],
			]
		);

		$this->add_control(
			'enable_links',
			[
				'label'     => esc_html__( 'Enable Links', 'elementify-addons-for-elementor' ),
				'type'      => Controls_Manager::SWITCHER,
				'default'   => 'yes',
				'separator' => 'before',
			]
		);

		$this->add_control(
			'pause_on_hover',
			[
				'label'       => esc_html__( 'Pause on Hover', 'elementify-addons-for-elementor' ),
				'type'        => Controls_Manager::SWITCHER,
				// It always paused on hover, whatever this said; on by default keeps that.
				'default'     => 'yes',
				'separator'   => 'before',
				'condition'   => [ 'layout' => 'marquee' ],
				'description' => esc_html__( 'Keyboard focus always pauses it.', 'elementify-addons-for-elementor' ),
			]
		);

		$this->end_controls_section();
	}

	/**
	 * Register style controls.
	 *
	 * @since 1.0.0
	 */
	protected function register_style_controls(): void {
		$this->start_controls_section(
			'logo_style_section',
			[
				'label' => esc_html__( 'Logos', 'elementify-addons-for-elementor' ),
				'tab'   => Controls_Manager::TAB_STYLE,
			]
		);

		$this->add_control(
			'logo_hover_effect',
			[
				'label'        => esc_html__( 'Hover Effect', 'elementify-addons-for-elementor' ),
				'type'         => Controls_Manager::SELECT,
				'options'      => [
					'none'      => esc_html__( 'None', 'elementify-addons-for-elementor' ),
					'grayscale' => esc_html__( 'Grayscale', 'elementify-addons-for-elementor' ),
					'scale'     => esc_html__( 'Scale', 'elementify-addons-for-elementor' ),
					'opacity'   => esc_html__( 'Opacity', 'elementify-addons-for-elementor' ),
				],
				'default'      => 'none',
				'prefix_class' => 'eae-logo-hover-',
			]
		);

		$this->add_control(
			'logo_transition',
			[
				'label'     => esc_html__( 'Hover Transition (ms)', 'elementify-addons-for-elementor' ),
				'type'      => Controls_Manager::NUMBER,
				'min'       => 0,
				'max'       => 3000,
				'step'      => 50,
				'condition' => [ 'logo_hover_effect!' => 'none' ],
				'selectors' => [
					'{{WRAPPER}} .eae-logos' => '--eae-logo-transition: {{VALUE}}ms;',
				],
			]
		);

		$this->add_group_control(
			Group_Control_Border::get_type(),
			[
				'name'      => 'logo_border',
				'selector'  => '{{WRAPPER}} .eae-logo-item',
				'separator' => 'before',
			]
		);

		$this->add_responsive_control(
			'logo_border_radius',
			[
				'label'      => esc_html__( 'Border Radius', 'elementify-addons-for-elementor' ),
				'type'       => Controls_Manager::DIMENSIONS,
				'size_units' => [ 'px', '%' ],
				'selectors'  => [
					'{{WRAPPER}} .eae-logo-item' => 'border-radius: {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};',
				],
			]
		);

		$this->add_group_control(
			Group_Control_Box_Shadow::get_type(),
			[
				'name'     => 'logo_shadow',
				'selector' => '{{WRAPPER}} .eae-logo-item',
			]
		);

		$this->add_responsive_control(
			'logo_padding',
			[
				'label'      => esc_html__( 'Padding', 'elementify-addons-for-elementor' ),
				'type'       => Controls_Manager::DIMENSIONS,
				'size_units' => [ 'px', '%' ],
				'selectors'  => [
					'{{WRAPPER}} .eae-logo-item' => 'padding: {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};',
				],
				'separator'  => 'before',
			]
		);

		$this->add_responsive_control(
			'logo_margin',
			[
				'label'      => esc_html__( 'Margin', 'elementify-addons-for-elementor' ),
				'type'       => Controls_Manager::DIMENSIONS,
				'size_units' => [ 'px', '%' ],
				'selectors'  => [
					'{{WRAPPER}} .eae-logo-item' => 'margin: {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};',
				],
			]
		);

		$this->end_controls_section();

		$this->start_controls_section(
			'caption_style_section',
			[
				'label'     => esc_html__( 'Title', 'elementify-addons-for-elementor' ),
				'tab'       => Controls_Manager::TAB_STYLE,
				'condition' => [ 'show_caption' => 'yes' ],
			]
		);

		$this->add_control(
			'caption_color',
			[
				'label'     => esc_html__( 'Color', 'elementify-addons-for-elementor' ),
				'type'      => Controls_Manager::COLOR,
				'selectors' => [
					'{{WRAPPER}} .eae-logo-caption' => 'color: {{VALUE}};',
				],
			]
		);

		$this->add_group_control(
			Group_Control_Typography::get_type(),
			[
				'name'     => 'caption_typography',
				'selector' => '{{WRAPPER}} .eae-logo-caption',
			]
		);

		$this->add_responsive_control(
			'caption_spacing',
			[
				'label'      => esc_html__( 'Spacing', 'elementify-addons-for-elementor' ),
				'type'       => Controls_Manager::SLIDER,
				'size_units' => [ 'px', 'em' ],
				'selectors'  => [
					'{{WRAPPER}} .eae-logo-caption' => 'margin-top: {{SIZE}}{{UNIT}};',
				],
			]
		);

		$this->end_controls_section();

		$this->start_controls_section(
			'container_style_section',
			[
				'label' => esc_html__( 'Container', 'elementify-addons-for-elementor' ),
				'tab'   => Controls_Manager::TAB_STYLE,
			]
		);

		$this->add_group_control(
			Group_Control_Background::get_type(),
			[
				'name'     => 'container_background',
				'types'    => [ 'classic', 'gradient' ],
				'selector' => '{{WRAPPER}} .eae-logo-scroller',
			]
		);

		$this->add_responsive_control(
			'container_padding',
			[
				'label'      => esc_html__( 'Padding', 'elementify-addons-for-elementor' ),
				'type'       => Controls_Manager::DIMENSIONS,
				'size_units' => [ 'px', '%' ],
				'selectors'  => [
					'{{WRAPPER}} .eae-logo-scroller' => 'padding: {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};',
				],
			]
		);

		$this->add_responsive_control(
			'container_margin',
			[
				'label'      => esc_html__( 'Margin', 'elementify-addons-for-elementor' ),
				'type'       => Controls_Manager::DIMENSIONS,
				'size_units' => [ 'px', '%' ],
				'selectors'  => [
					'{{WRAPPER}} .eae-logos' => 'margin: {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};',
				],
			]
		);

		$this->end_controls_section();
	}

	/**
	 * Alt text for a logo: its title; for a linked logo without one, the
	 * link's host, so the link has a name; otherwise the media library alt.
	 *
	 * @since 1.1.0
	 * @param array<mixed> $logo   Logo data.
	 * @param bool         $linked Whether the logo is a link.
	 * @return string Plain text.
	 */
	protected function get_logo_alt( array $logo, bool $linked ): string {
		$title = trim( wp_strip_all_tags( (string) ( $logo['logo_title'] ?? '' ) ) );
		if ( '' !== $title ) {
			return $title;
		}
		if ( $linked ) {
			$host = wp_parse_url( (string) $logo['logo_link']['url'], PHP_URL_HOST );
			if ( is_string( $host ) && '' !== $host ) {
				return preg_replace( '/^www\./', '', $host ) ?? $host;
			}
		}
		$id = absint( $logo['logo_image']['id'] ?? 0 );
		return $id ? trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) ) : '';
	}

	/**
	 * Render the logo image.
	 *
	 * Media library images use the chosen Image Size (with srcset, width and
	 * height); other URLs (the placeholder, external images) print as given.
	 *
	 * @since 1.0.0
	 * @param array<mixed> $logo Logo data.
	 * @param string       $alt  Alt text.
	 * @return string HTML for the logo image.
	 */
	protected function render_logo_image( array $logo, string $alt = '' ): string {
		if ( empty( $logo['logo_image']['url'] ) ) {
			return '';
		}

		$settings = $this->get_settings_for_display();
		$id       = absint( $logo['logo_image']['id'] ?? 0 );
		$attrs    = [
			'class'    => 'eae-logo-img',
			'alt'      => $alt,
			'loading'  => 'lazy',
			'decoding' => 'async',
		];

		if ( $id && wp_attachment_is_image( $id ) ) {
			$size = (string) ( $settings['logo_thumbnail_size'] ?? 'full' );
			if ( 'custom' !== $size ) {
				// WordPress adds loading and decoding itself (and leaves them off where it should).
				unset( $attrs['loading'], $attrs['decoding'] );
				return wp_get_attachment_image( $id, '' !== $size ? $size : 'full', false, $attrs );
			}
			$src = Group_Control_Image_Size::get_attachment_image_src( (string) $id, 'logo_thumbnail', $settings );
			if ( $src ) {
				return sprintf( '<img src="%s" %s />', esc_url( $src ), $this->render_html_attributes( $attrs ) );
			}
		}

		return sprintf( '<img src="%s" %s />', esc_url( $logo['logo_image']['url'] ), $this->render_html_attributes( $attrs ) );
	}

	/**
	 * Render the widget output.
	 *
	 * @since 1.0.0
	 */
	protected function render(): void {
		$settings = $this->get_settings_for_display();

		if ( empty( $settings['logos_list'] ) || ! is_array( $settings['logos_list'] ) ) {
			return;
		}

		$layout       = 'grid' === ( $settings['layout'] ?? '' ) ? 'grid' : 'marquee';
		$links_on     = 'yes' === ( $settings['enable_links'] ?? '' );
		$show_caption = 'yes' === ( $settings['show_caption'] ?? '' );

		$this->add_render_attribute(
			[
				'wrapper'        => [
					'class' => [ 'eae-logos', 'eae-logos--' . $layout ],
				],
				'scroller'       => [
					'class'            => 'eae-logo-scroller',
					'data-layout'      => $layout,
					'data-direction'   => 'right' === ( $settings['direction'] ?? '' ) ? 'right' : 'left',
					'data-pause-hover' => 'yes' === ( $settings['pause_on_hover'] ?? '' ) ? 'yes' : 'no',
				],
				'scroller-inner' => [
					'class' => 'eae-logo-scroller__inner scroller__inner',
				],
			]
		);

		?>
		<div <?php $this->print_render_attribute_string( 'wrapper' ); ?>>
			<div <?php $this->print_render_attribute_string( 'scroller' ); ?>>
				<ul <?php $this->print_render_attribute_string( 'scroller-inner' ); ?>>
					<?php
					foreach ( $settings['logos_list'] as $index => $item ) :
						if ( empty( $item['logo_image']['url'] ) ) {
							continue;
						}

						$linked  = $links_on && ! empty( $item['logo_link']['url'] );
						$alt     = $this->get_logo_alt( $item, $linked );
						$caption = $show_caption ? trim( wp_strip_all_tags( (string) ( $item['logo_title'] ?? '' ) ) ) : '';
						$figure  = '<figure class="eae-logo-image">' . $this->render_logo_image( $item, $alt )
							. ( '' !== $caption ? '<figcaption class="eae-logo-caption">' . esc_html( $caption ) . '</figcaption>' : '' )
							. '</figure>';

						if ( $linked ) {
							$link_key = 'logo-link-' . $index;
							$this->add_render_attribute( $link_key, 'class', 'eae-logo-link' );
							// Native: target, rel and the link's custom attributes, escaped.
							$this->add_link_attributes( $link_key, $item['logo_link'] );
						}
						?>
						<li class="eae-logo-item">
							<?php if ( $linked ) : ?>
								<a <?php $this->print_render_attribute_string( $link_key ); ?>>
									<?php echo wp_kses( $figure, $this->allowed_figure_html() ); ?>
								</a>
							<?php else : ?>
								<?php echo wp_kses( $figure, $this->allowed_figure_html() ); ?>
							<?php endif; ?>
						</li>
					<?php endforeach; ?>
				</ul>
			</div>
		</div>
		<?php
	}

	/**
	 * Allowed HTML for a logo: post HTML, plus the responsive image attributes
	 * wp_kses_post() strips (srcset, sizes, decoding, fetchpriority).
	 *
	 * @since 1.1.0
	 * @return array<string, array<string, bool>>
	 */
	protected function allowed_figure_html(): array {
		static $allowed = null;
		if ( null === $allowed ) {
			$allowed        = wp_kses_allowed_html( 'post' );
			$allowed['img'] = array_merge(
				$allowed['img'] ?? [],
				[
					'srcset'        => true,
					'sizes'         => true,
					'decoding'      => true,
					'fetchpriority' => true,
					'loading'       => true,
				]
			);
		}
		return $allowed;
	}

	/**
	 * Utils method to render HTML attributes.
	 *
	 * @since 1.0.0
	 * @param array<mixed> $attributes Key-value pairs of attributes.
	 * @return string Rendered HTML attributes.
	 */
	protected function render_html_attributes( array $attributes ): string {
		$rendered_attributes = [];

		foreach ( $attributes as $key => $value ) {
			if ( is_bool( $value ) ) {
				if ( $value ) {
					$rendered_attributes[] = esc_attr( $key );
				}
			} elseif ( isset( $value ) ) {
				$rendered_attributes[] = sprintf( '%s="%s"', esc_attr( $key ), esc_attr( $value ) );
			}
		}

		return implode( ' ', $rendered_attributes );
	}
}
