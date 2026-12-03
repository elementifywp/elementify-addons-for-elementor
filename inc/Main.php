<?php
/**
 * The main plugin class.
 *
 * @package ElementifyAddons
 */

declare( strict_types = 1 );

namespace ElementifyAddons;

use ElementifyAddons\Contracts\Traits\Singleton;

/**
 * Class - Main
 */
final class Main {
	use Singleton;

	/**
	 * Minimum supported WordPress version (keep in sync with the plugin header).
	 */
	public const MIN_WP_VERSION = '6.4';

	/**
	 * Registrable classes are entrypoints that "hook" into WordPress.
	 * They should implement the Registrable interface.
	 *
	 * @var class-string<\ElementifyAddons\Contracts\Interfaces\Registrable>[]
	 */
	private const REGISTRABLE_CLASSES = [
		Modules\Core\Assets::class,
		Modules\Core\Lifecycle::class,
		Modules\Settings\Settings::class,
		Modules\Settings\Admin::class,
		Modules\Rest\Settings_Controller::class,
		Modules\Rest\Templates_Controller::class,
		Modules\Elementor\Integration::class,
		Modules\Library\Manager::class,
	];

	/**
	 * Instantiated registrable classes, keyed by class name, so other code
	 * can retrieve the same instance that had register_hooks() called on it.
	 *
	 * @var array<class-string, \ElementifyAddons\Contracts\Interfaces\Registrable>
	 */
	private array $instances = [];

	/**
	 * {@inheritDoc}
	 */
	public static function instance(): self {
		if ( ! isset( self::$instance ) ) {
			self::$instance = new self();
			self::$instance->setup();
		}

		return self::$instance;
	}

	/**
	 * Pre-1.1 name of instance().
	 *
	 * @deprecated 1.1.0 Use Main::instance().
	 *
	 * @return self
	 */
	public static function get_instance(): self {
		_deprecated_function( __METHOD__, '1.1.0', __CLASS__ . '::instance()' );

		return self::instance();
	}

	/**
	 * Get an already-instantiated registrable class.
	 *
	 * Returns null if the class hasn't been loaded (e.g. the WordPress
	 * version is too old) or isn't in REGISTRABLE_CLASSES.
	 *
	 * @param class-string $class_name Fully-qualified class name.
	 * @return object|null
	 */
	public function get_instance_of( string $class_name ) {
		return $this->instances[ $class_name ] ?? null;
	}

	/**
	 * Setup the plugin.
	 *
	 * Bails early (without loading any registrable classes) when the
	 * WordPress version is too old.
	 *
	 * @return void
	 */
	private function setup(): void {
		if ( ! $this->is_wp_compatible() ) {
			return;
		}

		add_action( 'init', [ $this, 'load_textdomain' ] );

		// Load the plugin classes.
		$this->load();
	}

	/**
	 * Whether WordPress is recent enough. Renders an admin notice if not.
	 *
	 * @return bool
	 */
	private function is_wp_compatible(): bool {
		global $wp_version;

		if ( version_compare( (string) $wp_version, self::MIN_WP_VERSION, '>=' ) ) {
			return true;
		}

		add_action(
			'admin_notices',
			static function (): void {
				global $wp_version;

				printf(
					'<div class="notice notice-error"><p>%s</p></div>',
					sprintf(
						/* translators: 1: Minimum required WordPress version, 2: Current WordPress version */
						esc_html__( 'Elementify Addons for Elementor requires WordPress %1$s or higher. You are running version %2$s. Please upgrade WordPress.', 'elementify-addons-for-elementor' ),
						'<strong>' . esc_html( self::MIN_WP_VERSION ) . '</strong>',
						'<strong>' . esc_html( (string) $wp_version ) . '</strong>'
					)
				);
			}
		);

		return false;
	}

	/**
	 * Load plugin translations.
	 *
	 * @return void
	 */
	public function load_textdomain(): void {
		load_plugin_textdomain(
			'elementify-addons-for-elementor',
			false,
			dirname( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_BASENAME ) . '/languages'
		);
	}

	/**
	 * Load the plugin classes.
	 *
	 * Instantiates each class in REGISTRABLE_CLASSES, calls its
	 * register_hooks() method, and keeps the instance around in
	 * $instances for later retrieval via get_instance_of().
	 *
	 * @return void
	 */
	private function load(): void {
		/**
		 * Filters the registrable classes the plugin loads.
		 *
		 * @param class-string[] $classes Fully-qualified class names, in load order.
		 */
		$classes = (array) apply_filters( 'elementify_addons_for_elementor_registrable_classes', self::REGISTRABLE_CLASSES );

		foreach ( $classes as $class_name ) {
			if ( ! is_string( $class_name ) || ! class_exists( $class_name ) ) {
				continue;
			}

			$instance = new $class_name();

			if ( ! $instance instanceof Contracts\Interfaces\Registrable ) {
				continue;
			}

			$this->instances[ $class_name ] = $instance;
			$instance->register_hooks();
		}

		add_action( 'init', [ $this, 'fire_legacy_init_actions' ], 8 );
	}

	/**
	 * Fire the pre-1.1 `elementify_addons_for_elementor_singleton_init_{$class}`
	 * actions, at the moment (init, priority 8) and with the class names
	 * they had before.
	 *
	 * @return void
	 */
	public function fire_legacy_init_actions(): void {
		$legacy_names = array_flip( Autoloader::LEGACY_CLASSES );
		// Utils and the library source were singletons too.
		$loaded = array_merge( [ self::class, Utils::class ], array_keys( $this->instances ), [ Modules\Library\Source::class ] );

		foreach ( $loaded as $class_name ) {
			if ( ! isset( $legacy_names[ $class_name ] ) ) {
				continue;
			}

			do_action( sprintf( 'elementify_addons_for_elementor_singleton_init_%s', $legacy_names[ $class_name ] ) ); // phpcs:ignore WordPress.NamingConventions.ValidHookName.UseUnderscores, WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- Pre-1.1 hook name (prefixed), kept for compatibility.
		}
	}
}
