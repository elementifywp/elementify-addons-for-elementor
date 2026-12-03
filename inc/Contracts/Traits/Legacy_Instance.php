<?php
/**
 * Keeps the pre-1.1 `get_instance()` of classes that used to be singletons.
 *
 * @package ElementifyAddons\Contracts\Traits
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Contracts\Traits;

use ElementifyAddons\Main;

/**
 * Trait - Legacy_Instance
 */
trait Legacy_Instance {

	/**
	 * Pre-1.1 singleton accessor. Returns the instance the plugin loaded.
	 *
	 * @deprecated 1.1.0 Use ElementifyAddons\Main::instance()->get_instance_of( Class::class ).
	 *
	 * @return static
	 */
	public static function get_instance() {
		_deprecated_function( static::class . '::get_instance', '1.1.0', 'ElementifyAddons\Main::instance()->get_instance_of()' );

		$instance = Main::instance()->get_instance_of( static::class );

		return $instance instanceof static ? $instance : new static(); // @phpstan-ignore new.static
	}
}
