<?php
/**
 * Enqueue assets.
 *
 * @package ElementifyAddons\Modules\Core
 * @since 1.0.0
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Core;

use ElementifyAddons\Contracts\Interfaces\Registrable;
use ElementifyAddons\Contracts\Traits\Legacy_Instance;

defined( 'ABSPATH' ) || exit; // Exit if accessed directly.

/**
 * Class Assets
 */
class Assets implements Registrable {
	use Legacy_Instance;

	/**
	 * Widgets with their own stylesheet and script (assets/src/css/widgets/_<name>.scss,
	 * assets/src/js/widgets/<name>.js), registered as `elementify-addons-for-elementor-widget-<name>`.
	 */
	public const WIDGET_ASSETS = [ 'animated-text', 'form-styler', 'logos-carousel', 'portfolio', 'tabs', 'testimonials' ];

	/**
	 * {@inheritDoc}
	 */
	public function register_hooks(): void {
		add_action( 'wp_enqueue_scripts', [ $this, 'register_assets' ], 20 );
		add_action( 'elementor/frontend/before_register_scripts', [ $this, 'frontend_assets' ] );
		add_action( 'elementor/preview/enqueue_styles', [ $this, 'preview_assets' ] );
		add_action( 'elementor/editor/after_enqueue_scripts', [ $this, 'editor_assets' ] );
	}

	/**
	 * Add inline styles for editor.
	 *
	 * @return void
	 */
	public function preview_assets() {

		$suffix = is_rtl() ? '-rtl' : '';
		// Enqueue styles.
		wp_enqueue_style( 'elementify-addons-for-elementor-preview', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . "css/editor{$suffix}.css", [ 'elementify-addons-for-elementor-icons' ], (string) filemtime( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . "/css/editor{$suffix}.css" ), 'all' );
	}

	/**
	 * Register and enqueue assets.
	 *
	 * @return void
	 */
	public function register_assets() {
		$suffix = is_rtl() ? '-rtl' : '';
		// Enqueue styles.
		wp_register_style( 'elementify-addons-for-elementor-icons', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . "css/icon{$suffix}.css", [], (string) filemtime( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . "/css/icon{$suffix}.css" ), 'all' );
		wp_enqueue_style( 'elementify-addons-for-elementor', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . "css/main{$suffix}.css", [ 'elementify-addons-for-elementor-icons', 'elementor-frontend' ], (string) filemtime( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . "/css/main{$suffix}.css" ), 'all' );

		// Register scripts.
		$asset_config_file = sprintf( '%s/js/main.asset.php', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH );

		if ( ! file_exists( $asset_config_file ) ) {
			return;
		}

		$editor_asset    = include $asset_config_file; // phpcs:ignore WordPressVIPMinimum.Files.IncludingFile.UsingVariable -- Generated *.asset.php from the plugin's own build; `include`, not `include_once`, so a second call still gets the array.
		$js_dependencies = ( ! empty( $editor_asset['dependencies'] ) ) ? $editor_asset['dependencies'] : [];
		$version         = ( ! empty( $editor_asset['version'] ) ) ? $editor_asset['version'] : filemtime( $asset_config_file );

		wp_enqueue_script(
			'elementify-addons-for-elementor',
			ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . 'js/main.js',
			array_unique( array_merge( $js_dependencies, [ 'jquery' ] ) ),
			$version,
			true
		);
	}

	/**
	 * Register frontend assets.
	 *
	 * @since 1.0.0
	 * @return void
	 */
	public function frontend_assets() {
		$suffix = is_rtl() ? '-rtl' : '';

		// Third-party libraries. Swiper is not here: Elementor registers its own `swiper` handle.
		wp_register_script(
			'typed',
			ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . 'libraries/typed/typed.umd.js',
			[],
			'2.1.0',
			true
		);
		wp_register_script(
			'isotope',
			ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . 'libraries/isotope/isotope.pkgd.min.js',
			[ 'jquery', 'imagesloaded' ],
			'3.0.6',
			true
		);
		wp_register_script(
			'packery',
			ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . 'libraries/isotope/packery-mode.pkgd.min.js',
			[ 'jquery', 'isotope', 'imagesloaded' ],
			'3.0.6',
			true
		);

		// One stylesheet and script per widget: Elementor loads them only for the widgets on the page.
		$handles = [];
		foreach ( self::WIDGET_ASSETS as $name ) {
			$handle = 'elementify-addons-for-elementor-widget-' . $name;
			$css    = "css/widgets/{$name}{$suffix}.css";
			if ( file_exists( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . $css ) ) {
				wp_register_style( $handle, ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . $css, [ 'elementify-addons-for-elementor-icons' ], (string) filemtime( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . $css ), 'all' );
			}

			$asset_file = ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . "js/widgets/{$name}.asset.php";
			if ( file_exists( $asset_file ) ) {
				$asset = include $asset_file; // phpcs:ignore WordPressVIPMinimum.Files.IncludingFile.UsingVariable -- Generated *.asset.php from the plugin's own build.
				wp_register_script(
					$handle,
					ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . "js/widgets/{$name}.js",
					array_unique( array_merge( $asset['dependencies'] ?? [], [ 'jquery' ] ) ),
					(string) ( $asset['version'] ?? filemtime( $asset_file ) ),
					true
				);
			}
			$handles[] = $handle;
		}

		/*
		 * The 1.0 handle that held every widget. It now only pulls in the per-widget files, so
		 * pages whose Elementor asset cache still lists it, and code that depends on it, get the
		 * same files once instead of a second copy of every widget.
		 */
		wp_register_style( 'elementify-addons-for-elementor-widget', false, array_values( array_filter( $handles, static fn( $h ) => wp_style_is( $h, 'registered' ) ) ), ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION );
		wp_register_script( 'elementify-addons-for-elementor-widget', false, array_values( array_filter( $handles, static fn( $h ) => wp_script_is( $h, 'registered' ) ) ), ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION, true );
	}

	/**
	 * Register elementor editor assets.
	 *
	 * @since 1.0.0
	 * @return void
	 */
	public function editor_assets() {
		// Register styles.
		$suffix = is_rtl() ? '-rtl' : '';
		wp_register_style( 'elementify-addons-for-elementor-icons', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . "css/icon{$suffix}.css", [], (string) filemtime( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . "/css/icon{$suffix}.css" ), 'all' );
		// wp-components: the library modal is built from WordPress components, whose styles Elementor's editor does not load.
		wp_enqueue_style( 'elementify-addons-for-elementor-editor', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . "css/editor{$suffix}.css", [ 'elementify-addons-for-elementor-icons', 'wp-components' ], (string) filemtime( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . "/css/editor{$suffix}.css" ), 'all' );

		// Register scripts.
		$asset_config_file = sprintf( '%s/js/editor.asset.php', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH );
		if ( ! file_exists( $asset_config_file ) ) {
			return;
		}
		$editor_asset    = include $asset_config_file; // phpcs:ignore WordPressVIPMinimum.Files.IncludingFile.UsingVariable -- Generated *.asset.php from the plugin's own build; `include`, not `include_once`, so a second call still gets the array.
		$js_dependencies = ( ! empty( $editor_asset['dependencies'] ) ) ? $editor_asset['dependencies'] : [];
		$version         = ( ! empty( $editor_asset['version'] ) ) ? $editor_asset['version'] : filemtime( $asset_config_file );
		wp_enqueue_script(
			'isotope',
			ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . 'libraries/isotope/isotope.pkgd.min.js',
			[ 'jquery', 'imagesloaded' ],
			'3.0.6',
			true
		);
		wp_enqueue_script(
			'packery',
			ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . 'libraries/isotope/packery-mode.pkgd.min.js',
			[ 'jquery', 'isotope', 'imagesloaded' ],
			'3.0.6',
			true
		);
		wp_enqueue_script(
			'elementify-addons-for-elementor-editor',
			ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . 'js/editor.js',
			array_unique( array_merge( $js_dependencies, [ 'jquery', 'isotope', 'packery' ] ) ),
			$version,
			true
		);

		// Localize script.
		wp_localize_script(
			'elementify-addons-for-elementor-editor',
			'etiSettings',
			[
				'nonce'   => wp_create_nonce( 'eti_nonce' ),
				'restUrl' => rest_url( 'elementify-addons-for-elementor/v1/' ),
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'strings' => [
					'importTemplates' => __( 'Import Templates', 'elementify-addons-for-elementor' ),
					'searchTemplates' => __( 'Search templates...', 'elementify-addons-for-elementor' ),
					'insert'          => __( 'Insert', 'elementify-addons-for-elementor' ),
					'preview'         => __( 'Preview', 'elementify-addons-for-elementor' ),
					'loading'         => __( 'Loading...', 'elementify-addons-for-elementor' ),
					'noTemplates'     => __( 'No templates found.', 'elementify-addons-for-elementor' ),
					'importing'       => __( 'Importing...', 'elementify-addons-for-elementor' ),
					'error'           => __( 'Error occurred. Please try again.', 'elementify-addons-for-elementor' ),
				],
			]
		);
	}
}
