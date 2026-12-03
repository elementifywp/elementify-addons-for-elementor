<?php
/**
 * Plugin activation and deactivation.
 *
 * @package ElementifyAddons\Modules\Core
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Core;

/**
 * Class - Lifecycle
 *
 * Static callbacks for register_activation_hook() / register_deactivation_hook().
 */
final class Lifecycle {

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
	 * On deactivation: flush rewrite rules and drop the redirect flag.
	 *
	 * @return void
	 */
	public static function deactivate(): void {
		flush_rewrite_rules(); // phpcs:ignore WordPressVIPMinimum.Functions.RestrictedFunctions.flush_rewrite_rules_flush_rewrite_rules -- Runs once, on deactivation.
		delete_option( self::REDIRECT_OPTION );
	}
}
