<?php
/**
 * Interface for Registrable classes.
 *
 * Registrable classes are those that register hooks (actions/filters) with WordPress.
 *
 * @package ElementifyAddons\Contracts\Interfaces
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Contracts\Interfaces;

/**
 * Interface - Registrable
 */
interface Registrable {

	/**
	 * Registers class methods to WordPress.
	 *
	 * WordPress actions/filters should be included here.
	 *
	 * @return void
	 */
	public function register_hooks(): void;
}
