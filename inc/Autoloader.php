<?php
/**
 * Autoloader for PHP classes inside the plugin.
 *
 * Wraps the Composer autoloader to provide graceful failure if it is missing,
 * and keeps the pre-1.1 class names (Elementify_Addons_For_Elementor\Inc\*)
 * working as aliases of the new ones.
 *
 * @package ElementifyAddons
 */

declare( strict_types = 1 );

namespace ElementifyAddons;

/**
 * Class - Autoloader
 */
final class Autoloader {

	/**
	 * Pre-1.1 class names and the classes they now point to. Loaded lazily:
	 * an old name only resolves (via class_alias) when something asks for it.
	 *
	 * @var array<string, class-string>
	 */
	public const LEGACY_CLASSES = [
		'Elementify_Addons_For_Elementor\Inc\Plugin'       => Main::class,
		'Elementify_Addons_For_Elementor\Inc\Utils'        => Utils::class,
		'Elementify_Addons_For_Elementor\Inc\Assets'       => Modules\Core\Assets::class,
		'Elementify_Addons_For_Elementor\Inc\Dashboard'    => Modules\Settings\Admin::class,
		'Elementify_Addons_For_Elementor\Inc\Integration'  => Modules\Elementor\Integration::class,
		'Elementify_Addons_For_Elementor\Inc\Library_Manager' => Modules\Library\Manager::class,
		'Elementify_Addons_For_Elementor\Inc\Library_Source' => Modules\Library\Source::class,
		'Elementify_Addons_For_Elementor\Inc\Rest_Endpoint' => Modules\Rest\Settings_Controller::class,
		'Elementify_Addons_For_Elementor\Inc\Widgets\Animated_Text' => Modules\Elementor\Widgets\AnimatedText::class,
		'Elementify_Addons_For_Elementor\Inc\Widgets\Form_Styler' => Modules\Elementor\Widgets\FormStyler::class,
		'Elementify_Addons_For_Elementor\Inc\Widgets\Logos' => Modules\Elementor\Widgets\Logos::class,
		'Elementify_Addons_For_Elementor\Inc\Widgets\Portfolio' => Modules\Elementor\Widgets\Portfolio::class,
		'Elementify_Addons_For_Elementor\Inc\Widgets\Tabs' => Modules\Elementor\Widgets\Tabs::class,
		'Elementify_Addons_For_Elementor\Inc\Widgets\Testimonials' => Modules\Elementor\Widgets\Testimonials::class,
	];

	/**
	 * Whether the autoloader has been loaded.
	 *
	 * @var bool
	 */
	protected static bool $is_loaded = false;

	/**
	 * Attempts to autoload the Composer dependencies.
	 *
	 * No-ops (returning true) when autoloading has been explicitly disabled
	 * via the ELEMENTIFY_ADDONS_FOR_ELEMENTOR_AUTOLOAD constant, and only
	 * requires the autoloader file once per request.
	 *
	 * @return bool True if the dependencies are loaded (or autoloading is
	 *              disabled), false if the autoloader file was missing.
	 */
	public static function autoload(): bool {
		if ( self::$is_loaded ) {
			return self::$is_loaded;
		}

		// If we're not *supposed* to autoload anything (another autoloader
		// provides the classes), only add the legacy aliases.
		if ( defined( 'ELEMENTIFY_ADDONS_FOR_ELEMENTOR_AUTOLOAD' ) && false === ELEMENTIFY_ADDONS_FOR_ELEMENTOR_AUTOLOAD ) {
			self::$is_loaded = true;
		} else {
			self::$is_loaded = self::require_autoloader( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_PATH . 'vendor/autoload.php' );
		}

		if ( self::$is_loaded ) {
			spl_autoload_register( [ self::class, 'load_legacy_class' ] );
		}

		return self::$is_loaded;
	}

	/**
	 * Resolve a pre-1.1 class name by aliasing it to its new class.
	 *
	 * @param string $class_name Requested class name.
	 * @return void
	 */
	public static function load_legacy_class( string $class_name ): void {
		$class_name = ltrim( $class_name, '\\' );

		if ( ! isset( self::LEGACY_CLASSES[ $class_name ] ) ) {
			return;
		}

		$target = self::LEGACY_CLASSES[ $class_name ];

		if ( class_exists( $target ) ) {
			class_alias( $target, $class_name );
		}
	}

	/**
	 * Attempts to load the autoloader file, if it exists.
	 *
	 * Triggers the missing-autoloader admin notice when the file isn't
	 * readable.
	 *
	 * @param string $autoloader_file The path to the autoloader file.
	 * @return bool True if the autoloader file was found and required,
	 *              false otherwise.
	 */
	protected static function require_autoloader( string $autoloader_file ): bool {
		if ( ! is_readable( $autoloader_file ) ) {
			self::missing_autoloader_notice();
			return false;
		}

		return (bool) require_once $autoloader_file; // phpcs:ignore WordPressVIPMinimum.Files.IncludingFile.UsingVariable -- Autoloader is a Composer file.
	}

	/**
	 * Registers an admin notice (and, under WP_DEBUG, an error log entry)
	 * reporting that the Composer autoloader is missing.
	 *
	 * @return void
	 */
	protected static function missing_autoloader_notice(): void {
		$hooks = [
			'admin_notices',
			'network_admin_notices',
		];

		foreach ( $hooks as $hook ) {
			add_action(
				$hook,
				static function (): void {
					$error_message = __( 'Elementify Addons for Elementor: The Composer autoloader was not found. If you installed the plugin from the GitHub source code, make sure to run `composer install`.', 'elementify-addons-for-elementor' );

					if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
						error_log( esc_html( $error_message ) ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- This is a development notice.
					}

					wp_admin_notice(
						$error_message,
						[
							'type'        => 'error',
							'dismissible' => false,
						]
					);
				}
			);
		}
	}
}
