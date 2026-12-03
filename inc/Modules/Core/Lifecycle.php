<?php
/**
 * Plugin activation, deactivation and updates.
 *
 * @package ElementifyAddons\Modules\Core
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Core;

use ElementifyAddons\Contracts\Interfaces\Registrable;

/**
 * Class - Lifecycle
 *
 * Static callbacks for register_activation_hook() / register_deactivation_hook(),
 * plus a one-time step after the plugin is updated in place.
 */
final class Lifecycle implements Registrable {

	/**
	 * Option holding the last activated plugin version.
	 */
	public const VERSION_OPTION = 'elementify_addons_for_elementor_version';

	/**
	 * Option flag that triggers a one-time redirect to the dashboard.
	 */
	public const REDIRECT_OPTION = 'elementify_addons_for_elementor_activation_redirect';

	/**
	 * On activation: flush rewrite rules after an update, record the
	 * version, and ask for the one-time dashboard redirect.
	 *
	 * @return void
	 */
	public static function activate(): void {
		$current_version = (string) get_option( self::VERSION_OPTION, '0.0.0' );

		if ( version_compare( $current_version, ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION, '<' ) ) {
			flush_rewrite_rules(); // phpcs:ignore WordPressVIPMinimum.Functions.RestrictedFunctions.flush_rewrite_rules_flush_rewrite_rules -- Runs once, on activation.
			update_option( self::VERSION_OPTION, ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION );
		}

		add_option( self::REDIRECT_OPTION, true );
	}

	/**
	 * {@inheritDoc}
	 */
	public function register_hooks(): void {
		add_action( 'elementor/init', [ self::class, 'maybe_upgrade' ] );
	}

	/**
	 * After an in-place update (which runs no activation hook): clear Elementor's
	 * generated CSS and per-page asset lists once, so pages pick up this version's
	 * stylesheet and script handles, then record the version.
	 *
	 * @return void
	 */
	public static function maybe_upgrade(): void {
		$stored = (string) get_option( self::VERSION_OPTION, '0.0.0' );

		if ( ! version_compare( $stored, ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION, '<' ) ) {
			return;
		}

		if ( class_exists( '\Elementor\Plugin' ) && \Elementor\Plugin::$instance ) {
			\Elementor\Plugin::$instance->files_manager->clear_cache();
		}

		update_option( self::VERSION_OPTION, ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION );
	}

	/**
	 * On deactivation: flush rewrite rules and drop the redirect flag.
	 *
	 * @return void
	 */
	public static function deactivate(): void {
		flush_rewrite_rules(); // phpcs:ignore WordPressVIPMinimum.Functions.RestrictedFunctions.flush_rewrite_rules_flush_rewrite_rules -- Runs once, on deactivation.
		delete_option( self::REDIRECT_OPTION );
	}
}
