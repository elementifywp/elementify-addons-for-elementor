<?php
/**
 * Data for the dashboard React app.
 *
 * @package ElementifyAddons\Modules\Settings
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Settings;

use ElementifyAddons\Modules\Rest\Abstract_REST_Controller;
use ElementifyAddons\Utils;

/**
 * Builds `ElementifyAddonsLocalize.dashboard` (assets/src/js/admin).
 */
final class Dashboard {

	/**
	 * Documentation URL.
	 */
	private const DOCS_URL = 'https://elementifywp.com/elementify-addons-docs';

	/**
	 * Everything the dashboard shows.
	 *
	 * @return array<string, mixed>
	 */
	public static function get_data(): array {
		$white_label = Utils::white_label( 'dashboard' );
		$white_label = is_array( $white_label ) ? $white_label : [];
		$options     = Settings::get_options();
		$options     = is_array( $options ) ? $options : [];
		$widgets     = [];

		foreach ( Widgets::get_widgets() as $id => $widget ) {
			$widgets[] = [
				'id'          => $id,
				'label'       => $widget['label'],
				'description' => $widget['description'],
				'icon'        => $widget['icon'],
				'enabled'     => ! empty( $options[ $id ] ),
			];
		}

		return [
			'product'   => [
				'name'       => (string) ( $white_label['title'] ?? __( 'Elementify Addons', 'elementify-addons-for-elementor' ) ),
				'logo'       => esc_url_raw( (string) ( $white_label['logo'] ?? '' ) ),
				'version'    => ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION,
				'docsUrl'    => self::DOCS_URL,
				'newPageUrl' => self::new_page_url(),
			],
			'welcome'   => wp_strip_all_tags( (string) ( $white_label['notice'] ?? '' ) ),
			'widgets'   => $widgets,
			'resources' => self::resources( is_array( $white_label['content'] ?? null ) ? $white_label['content'] : [] ),
			'caps'      => [
				'manageOptions' => current_user_can( 'manage_options' ),
			],
			'restPath'  => '/' . Abstract_REST_Controller::NAMESPACE . '/settings',
			'settings'  => Admin::get_settings_sections(),
		];
	}

	/**
	 * URL that creates a new page in Elementor (or the block editor, without Elementor).
	 *
	 * @return string
	 */
	private static function new_page_url(): string {
		if ( class_exists( '\Elementor\Plugin' ) && \Elementor\Plugin::$instance ) {
			return (string) \Elementor\Plugin::$instance->documents->get_create_new_post_url( 'page' );
		}

		return admin_url( 'post-new.php?post_type=page' );
	}

	/**
	 * The white-label content cards, as `{icon, title, text, links[]}`.
	 * The 1.0 `btn_text`/`btn_link` button becomes the first link.
	 *
	 * @param array<int, mixed> $items White-label `dashboard.content`.
	 * @return array<int, array<string, mixed>>
	 */
	private static function resources( array $items ): array {
		$resources = [];

		foreach ( $items as $item ) {
			if ( ! is_array( $item ) || empty( $item['title'] ) ) {
				continue;
			}

			$links = [];
			if ( ! empty( $item['btn_text'] ) && ! empty( $item['btn_link'] ) ) {
				$links[] = [
					'title' => (string) $item['btn_text'],
					'url'   => esc_url_raw( (string) $item['btn_link'] ),
				];
			}
			foreach ( (array) ( $item['links'] ?? [] ) as $link ) {
				if ( is_array( $link ) && ! empty( $link['title'] ) && ! empty( $link['url'] ) ) {
					$links[] = [
						'title' => (string) $link['title'],
						'url'   => esc_url_raw( (string) $link['url'] ),
					];
				}
			}

			$resources[] = [
				'icon'  => self::sanitize_svg( (string) ( $item['icon'] ?? '' ) ),
				'title' => wp_strip_all_tags( (string) $item['title'] ),
				'text'  => wp_strip_all_tags( (string) ( $item['text'] ?? '' ) ),
				'links' => $links,
			];
		}

		return $resources;
	}

	/**
	 * Keep only basic SVG markup (the app prints it as HTML).
	 *
	 * @param string $svg Raw SVG.
	 * @return string
	 */
	private static function sanitize_svg( string $svg ): string {
		$shape = [
			'd'               => true,
			'fill'            => true,
			'stroke'          => true,
			'stroke-width'    => true,
			'stroke-linecap'  => true,
			'stroke-linejoin' => true,
			'fill-rule'       => true,
			'clip-rule'       => true,
			'transform'       => true,
		];

		return trim(
			wp_kses(
				$svg,
				[
					'svg'      => [
						'width'   => true,
						'height'  => true,
						'viewbox' => true,
						'fill'    => true,
						'xmlns'   => true,
					],
					'g'        => [ 'clip-path' => true ],
					'path'     => $shape,
					'rect'     => $shape + [
						'width'  => true,
						'height' => true,
						'x'      => true,
						'y'      => true,
					],
					'defs'     => [],
					'clippath' => [ 'id' => true ],
				]
			)
		);
	}
}
