<?php
/**
 * Plugin Name:       Elementify Addons for Elementor
 * Plugin URI:        https://elementifywp.com/elementify-addons
 * Description:       <a href="https://elementifywp.com/">Elementify Addons for Elementor</a> is a powerful and lightweight extension designed to supercharge your Elementor Page Builder. Packed with a collection of creative and fully customizable widgets, it helps you build faster and design smarter—just like a pro. Whether you're crafting landing pages, blogs, or business websites, Elementify Addons makes it easy to create stunning layouts with minimal effort and maximum flexibility.
 * Version:           1.0.4
 * Requires Plugins:  elementor
 * Requires at least: 6.4
 * Requires PHP:      8.0
 * Elementor tested up to: 3.35
 * Author:            elementifywp
 * Author URI:        https://elementifywp.com/
 * License:           GPLv3 or later
 * License URI:       https://www.gnu.org/licenses/gpl-3.0.en.html
 * Text Domain:       elementify-addons-for-elementor
 * Domain Path:       /languages
 *
 * @package           ElementifyAddons
 */

// This file must stay parseable by old PHP versions, so it can show the notice below.

defined( 'ABSPATH' ) || exit; // Exit if accessed directly.

/**
 * Define plugin constants.
 */
define( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION', '1.0.4' );
define( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_NAME', 'elementify-addons-for-elementor' );
define( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_PATH', plugin_dir_path( __FILE__ ) );
define( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_URL', plugin_dir_url( __FILE__ ) );
define( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BASENAME', plugin_basename( __FILE__ ) );
define( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_PATH . 'assets/build/' );
define( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BUILD_PATH_URL', ELEMENTIFY_ADDONS_FOR_ELEMENTOR_URL . 'assets/build/' );

// The plugin code needs PHP 8.0: on older versions, only explain why it is inactive.
if ( version_compare( PHP_VERSION, '8.0', '<' ) ) {
	add_action(
		'admin_notices',
		function () {
			printf(
				'<div class="notice notice-error"><p>%s</p></div>',
				sprintf(
					/* translators: 1: Minimum required PHP version, 2: Current PHP version */
					esc_html__( 'Elementify Addons for Elementor requires PHP %1$s or higher. You are running PHP %2$s. Please upgrade your PHP version.', 'elementify-addons-for-elementor' ),
					'<strong>8.0</strong>',
					'<strong>' . esc_html( PHP_VERSION ) . '</strong>'
				)
			);
		}
	);
	return;
}

// If the autoloader failed, we cannot proceed.
require_once __DIR__ . '/inc/Autoloader.php';
if ( ! \ElementifyAddons\Autoloader::autoload() ) {
	return;
}

register_activation_hook( __FILE__, [ '\ElementifyAddons\Modules\Core\Lifecycle', 'activate' ] );
register_deactivation_hook( __FILE__, [ '\ElementifyAddons\Modules\Core\Lifecycle', 'deactivate' ] );

// Load the plugin.
if ( class_exists( '\ElementifyAddons\Main' ) ) {
	\ElementifyAddons\Main::instance();
}

if ( ! function_exists( 'elementify_addons_for_elementor_has_pro' ) ) {
	/**
	 * Whether Elementify Addons Pro is active.
	 *
	 * @since 1.0.0
	 * @return bool
	 */
	function elementify_addons_for_elementor_has_pro() {
		return defined( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION_PRO' );
	}
}

if ( ! function_exists( 'elementify_addons_for_elementor_elementor' ) ) {
	/**
	 * Get the Elementor instance.
	 *
	 * @since 1.0.0
	 * @return \Elementor\Plugin
	 */
	function elementify_addons_for_elementor_elementor() {
		return \Elementor\Plugin::instance();
	}
}
