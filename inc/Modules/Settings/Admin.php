<?php
/**
 * Admin menu and dashboard page.
 *
 * @package ElementifyAddons\Modules\Settings
 * @since 1.0.0
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Settings;

use ElementifyAddons\Contracts\Interfaces\Registrable;
use ElementifyAddons\Contracts\Traits\Legacy_Instance;
use ElementifyAddons\Modules\Core\Lifecycle;
use ElementifyAddons\Utils;

defined( 'ABSPATH' ) || exit; // Exit if accessed directly.

/**
 * Class Admin
 */
class Admin implements Registrable {
	use Legacy_Instance;

	/**
	 * Menu information (white-label `admin_menu_page`), read on first use:
	 * it holds translated strings, which can't be built before `init`.
	 *
	 * @var array<string, mixed>|null
	 */
	private ?array $menu_info = null;

	/**
	 * {@inheritDoc}
	 */
	public function register_hooks(): void {
		add_action( 'admin_bar_menu', [ $this, 'add_toolbar_items' ], 500 );
		add_action( 'admin_menu', [ $this, 'add_admin_menu' ], 99 );
		add_action( 'admin_menu', [ $this, 'add_submenu' ], 100 );
		add_filter( 'plugin_action_links_' . ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BASENAME, [ $this, 'add_action_links' ] );
		add_filter( 'admin_body_class', [ $this, 'add_has_sticky_header' ] );
		add_action( 'admin_enqueue_scripts', [ $this, 'register_admin_assets' ] );

		// One-time redirect to the dashboard after activation.
		add_action( 'admin_init', [ $this, 'check_activation_redirect' ] );
	}

	/**
	 * White-label admin menu settings.
	 *
	 * @return array<string, mixed>
	 */
	private function menu_info(): array {
		if ( null === $this->menu_info ) {
			$white_label     = Utils::white_label();
			$this->menu_info = is_array( $white_label['admin_menu_page'] ?? null ) ? $white_label['admin_menu_page'] : [];
		}

		return $this->menu_info;
	}

	/**
	 * Adds Elementify Addons menu item to the WordPress admin bar.
	 *
	 * @since 1.0.0
	 * @param \WP_Admin_Bar $admin_bar The admin bar object.
	 * @return void
	 */
	public function add_toolbar_items( \WP_Admin_Bar $admin_bar ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$admin_bar->add_menu(
			[
				'id'    => 'elementify-addons-for-elementor',
				'title' => '<div class="eae-icon-addons"></div> ' . sanitize_text_field( $this->menu_info()['menu_title'] ),
				'href'  => Utils::get_dashboard_url(),
				'meta'  => [
					'title' => sanitize_text_field( $this->menu_info()['menu_title'] ),
				],
			]
		);
	}

	/**
	 * Adds the admin menu page.
	 *
	 * @since 1.0.0
	 * @return void
	 */
	public function add_admin_menu(): void {
		if ( empty( $this->menu_info() ) ) {
			return;
		}

		$menu_slug = $this->menu_info()['menu_slug'] ?? ELEMENTIFY_ADDONS_FOR_ELEMENTOR_NAME;

		add_menu_page(
			sanitize_text_field( $this->menu_info()['page_title'] ),
			sanitize_text_field( $this->menu_info()['menu_title'] ),
			'manage_options',
			$menu_slug,
			[ $this, 'render_page_callback' ],
			'dashicons-admin-generic', // Fallback icon.
			$this->menu_info()['position'] ?? null
		);
	}

	/**
	 * The dashboard's menu slug.
	 *
	 * @return string
	 */
	private function menu_slug(): string {
		return (string) ( $this->menu_info()['menu_slug'] ?? ELEMENTIFY_ADDONS_FOR_ELEMENTOR_NAME );
	}

	/**
	 * Adds "Dashboard" and "Settings" submenu items, only when there are
	 * settings sections (otherwise the single top-level item is enough).
	 *
	 * @return void
	 */
	public function add_submenu(): void {
		if ( empty( $this->menu_info() ) || ! self::has_settings() ) {
			return;
		}

		add_submenu_page(
			$this->menu_slug(),
			__( 'Dashboard', 'elementify-addons-for-elementor' ),
			__( 'Dashboard', 'elementify-addons-for-elementor' ),
			'manage_options',
			$this->menu_slug(),
			[ $this, 'render_page_callback' ],
			0
		);

		// Same screen, opened on its Settings tab.
		add_submenu_page(
			$this->menu_slug(),
			__( 'Settings', 'elementify-addons-for-elementor' ),
			__( 'Settings', 'elementify-addons-for-elementor' ),
			'manage_options',
			'admin.php?page=' . $this->menu_slug() . '&tab=settings'
		);
	}

	/**
	 * Sections of the dashboard's Settings tab, keyed by section, each with
	 * the data its React component reads. Add-ons add a section here and
	 * register its component as
	 * `window.ElementifyAddons.settingsSections[ key ]` in a script that
	 * depends on `elementify-addons-for-elementor-admin`.
	 *
	 * @return array<string, array<string, mixed>>
	 */
	public static function get_settings_sections(): array {
		/**
		 * Filters the dashboard's settings sections.
		 *
		 * @since 1.1.0
		 * @param array<string, array<string, mixed>> $sections Section data keyed by section.
		 */
		$sections = apply_filters( 'elementify_addons_for_elementor_settings_sections', [] );

		return is_array( $sections ) ? $sections : [];
	}

	/**
	 * Whether the Settings tab has anything to show (otherwise its tab and
	 * menu item are left out).
	 *
	 * @return bool
	 */
	public static function has_settings(): bool {
		return [] !== self::get_settings_sections();
	}

	/**
	 * Adds a "Settings" link to the plugin's row on the Plugins screen.
	 *
	 * @param mixed $links Existing links.
	 * @return array<int|string, string>
	 */
	public function add_action_links( $links ): array {
		$links = is_array( $links ) ? $links : [];

		if ( ! current_user_can( 'manage_options' ) ) {
			return $links;
		}

		$links[] = sprintf(
			'<a href="%s">%s</a>',
			esc_url( add_query_arg( 'tab', self::has_settings() ? 'settings' : 'widgets', admin_url( 'admin.php?page=' . $this->menu_slug() ) ) ),
			esc_html__( 'Settings', 'elementify-addons-for-elementor' )
		);

		return $links;
	}

	/**
	 * Gets the current screen base.
	 *
	 * @since 1.0.0
	 * @return string|null
	 */
	private function get_current_screen_base(): ?string {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

		return $screen->base ?? null;
	}

	/**
	 * Checks if the current screen is the plugin's menu page.
	 *
	 * @since 1.0.0
	 * @return bool True if the current screen is the menu page, false otherwise.
	 */
	public function is_menu_page(): bool {
		$screen_base   = $this->get_current_screen_base();
		$expected_base = 'toplevel_page_' . $this->menu_slug();

		return $screen_base === $expected_base;
	}

	/**
	 * Adds a sticky header class to the admin body.
	 *
	 * @since 1.0.0
	 * @param string $classes Space-separated string of class names.
	 * @return string Updated classes with sticky header class if applicable.
	 */
	public function add_has_sticky_header( string $classes ): string {
		if ( $this->is_menu_page() ) {
			$classes .= ' eae-dashboard-container';
		}

		return trim( $classes );
	}

	/**
	 * Renders the root div for the React application.
	 *
	 * @since 1.0.0
	 * @return void
	 */
	public function render_page_callback(): void {
		printf( '<div id="%s" class="eae-dashboard-wrap"></div>', esc_attr( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_NAME ) );
	}

	/**
	 * Registers and enqueues admin assets.
	 *
	 * @since 1.0.0
	 * @return void
	 */
	public function register_admin_assets(): void {
		$suffix = is_rtl() ? '-rtl' : '';
		// Enqueue icon font.
		wp_enqueue_style( 'elementify-addons-for-elementor-icons', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . "css/icon{$suffix}.css", [], (string) filemtime( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . "/css/icon{$suffix}.css" ), 'all' );

		$custom_css = "
        #toplevel_page_elementify-addons-for-elementor .wp-menu-image:before {
            content: '\\e001';
            font-family: 'ElementifyWP';
            font-size: 18px;
            line-height: 1;
            color: #fff;
        }
        #toplevel_page_elementify-addons-for-elementor .wp-menu-image img {
            width: 0 !important;
            height: 0 !important;
            display: none !important;
        }";
		wp_add_inline_style( 'elementify-addons-for-elementor-icons', $custom_css );

		// Only load assets on our plugin page.
		if ( ! $this->is_menu_page() ) {
			return;
		}
		// Register styles.
		wp_register_style( 'elementify-addons-for-elementor-admin', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . "css/admin{$suffix}.css", [ 'wp-components', 'dashicons' ], (string) filemtime( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH . "/css/admin{$suffix}.css" ), 'all' );

		// Enqueue Styles.
		wp_enqueue_style( 'elementify-addons-for-elementor-admin' );

		$asset_config_file = sprintf( '%s/js/admin.asset.php', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH );
		if ( ! file_exists( $asset_config_file ) ) {
			return;
		}

		$editor_asset    = include $asset_config_file; // phpcs:ignore WordPressVIPMinimum.Files.IncludingFile.UsingVariable -- Generated *.asset.php from the plugin's own build; `include`, not `include_once`, so a second call still gets the array.
		$js_dependencies = ( ! empty( $editor_asset['dependencies'] ) ) ? $editor_asset['dependencies'] : [ 'wp-api-fetch' ];
		$version         = ( ! empty( $editor_asset['version'] ) ) ? $editor_asset['version'] : filemtime( $asset_config_file );

		// Register scripts.
		wp_register_script(
			'elementify-addons-for-elementor-admin',
			ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL . 'js/admin.js',
			$js_dependencies,
			$version,
			true
		);

		// Enqueue scripts.
		wp_enqueue_script( 'elementify-addons-for-elementor-admin' );
		wp_set_script_translations( 'elementify-addons-for-elementor-admin', 'elementify-addons-for-elementor', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_PATH . 'languages' );

		/* Localize */
		$localize = apply_filters(
			'elementify_addons_for_elementor_admin_localize',
			[
				'version'     => $version,
				'root_id'     => ELEMENTIFY_ADDONS_FOR_ELEMENTOR_NAME,
				'nonce'       => wp_create_nonce( 'wp_rest' ),
				'store'       => ELEMENTIFY_ADDONS_FOR_ELEMENTOR_NAME . '-store',
				'rest_url'    => esc_url_raw( get_rest_url() ),
				'white_label' => Utils::white_label(),
				'dashboard'   => Dashboard::get_data(),
			]
		);
		wp_localize_script( 'elementify-addons-for-elementor-admin', 'ElementifyAddonsLocalize', $localize );
	}

	/**
	 * Checks if we need to redirect after activation, and redirects to the dashboard page if necessary.
	 */
	public function check_activation_redirect(): void {
		// Only run on admin pages and for the correct user.
		if ( ! is_admin() || ! current_user_can( 'manage_options' ) ) {
			return;
		}

		// Check if the redirect flag exists.
		if ( get_option( Lifecycle::REDIRECT_OPTION, false ) ) {
			// Delete the option so it only redirects once.
			delete_option( Lifecycle::REDIRECT_OPTION );

			// Perform the redirect (avoid during bulk activation).
			if ( ! Utils::is_bulk_activation() ) {
				wp_safe_redirect( Utils::get_dashboard_url() );
				exit;
			}
		}
	}
}
