<?php
/**
 * Singleton trait.
 *
 * @package ElementifyAddons\Contracts\Traits
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Contracts\Traits;

/**
 * Singleton trait.
 */
trait Singleton {
	/**
	 * Instance of the class.
	 *
	 * @var ?static
	 */
	protected static $instance;

	/**
	 * Prevent the class from being instantiated directly.
	 *
	 * @return void
	 */
	protected function __construct() {
		// To be implemented by the class using the trait.
	}

	/**
	 * Get the instance of the class.
	 *
	 * @return static
	 */
	public static function instance() {
		if ( ! isset( static::$instance ) ) {
			static::$instance = new static();
		}

		return static::$instance;
	}

	/**
	 * Prevent the class from being cloned.
	 *
	 * @return void
	 */
	final public function __clone() {
		_doing_it_wrong(
			__FUNCTION__,
			sprintf(
				// translators: %s: Class name.
				esc_html__( 'The %s class should not be cloned.', 'elementify-addons-for-elementor' ),
				esc_html( static::class ),
			),
			esc_html( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION )
		);
	}

	/**
	 * Prevent the class from being deserialized.
	 *
	 * @return void
	 */
	final public function __wakeup() {
		_doing_it_wrong(
			__FUNCTION__,
			sprintf(
				// translators: %s: Class name.
				esc_html__( 'De-serializing instances of %s is not allowed.', 'elementify-addons-for-elementor' ),
				esc_html( static::class ),
			),
			esc_html( ELEMENTIFY_ADDONS_FOR_ELEMENTOR_VERSION )
		);
	}
}
