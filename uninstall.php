<?php
/**
 * Remove the plugin's data when it is deleted from Plugins → Installed Plugins.
 *
 * Only the plugin's own settings and caches are removed. Templates imported
 * from the library are the site's content and stay.
 *
 * The plugin is not loaded here, so the names are listed directly. Keep them
 * in step with Settings::OPTION, Lifecycle::*_OPTION and Source::LIBRARY_CACHE_KEY.
 *
 * @package ElementifyAddons
 */

declare( strict_types = 1 );

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

/**
 * Delete the plugin's options and transients on the current site.
 *
 * @return void
 */
function elementify_addons_for_elementor_uninstall_site(): void {
	foreach ( [
		'elementify-addons-for-elementor',
		'elementify_addons_for_elementor_version',
		'elementify_addons_for_elementor_activation_redirect',
	] as $option ) {
		delete_option( $option );
	}

	delete_transient( 'eae_library_cache' );
}

if ( is_multisite() ) {
	// A network-activated plugin stores its data on every site.
	foreach ( get_sites(
		[
			'fields'     => 'ids',
			'number'     => 0,
			'network_id' => get_current_network_id(),
		]
	) as $elementify_addons_for_elementor_site_id ) {
		switch_to_blog( (int) $elementify_addons_for_elementor_site_id ); // phpcs:ignore WordPressVIPMinimum.Functions.RestrictedFunctions.switch_to_blog_switch_to_blog -- Only deletes options; no site hooks are needed.
		elementify_addons_for_elementor_uninstall_site();
		restore_current_blog();
	}
} else {
	elementify_addons_for_elementor_uninstall_site();
}
