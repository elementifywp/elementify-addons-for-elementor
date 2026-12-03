<?php
/**
 * Base REST controller.
 *
 * @package ElementifyAddons\Modules\Rest
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Rest;

use ElementifyAddons\Contracts\Interfaces\Registrable;
use WP_Error;
use WP_REST_Controller;

/**
 * Shared namespace, hook registration and permission checks.
 */
abstract class Abstract_REST_Controller extends WP_REST_Controller implements Registrable {

	/**
	 * REST namespace (unchanged since 1.0.0).
	 */
	public const NAMESPACE = 'elementify-addons-for-elementor/v1';

	/**
	 * {@inheritDoc}
	 *
	 * @var string
	 */
	protected $namespace = self::NAMESPACE;

	/**
	 * {@inheritDoc}
	 */
	public function register_hooks(): void {
		add_action( 'rest_api_init', [ $this, 'register_routes' ] );
	}

	/**
	 * Permission check: administrators (manage_options).
	 *
	 * @return true|WP_Error
	 */
	public function manage_options_permission() {
		if ( current_user_can( 'manage_options' ) ) {
			return true;
		}

		return new WP_Error(
			'rest_forbidden',
			__( 'You do not have permission to access this resource.', 'elementify-addons-for-elementor' ),
			[ 'status' => rest_authorization_required_code() ]
		);
	}

	/**
	 * Permission check: users who can edit posts or pages.
	 *
	 * @return true|WP_Error
	 */
	public function edit_posts_permission() {
		if ( current_user_can( 'edit_posts' ) || current_user_can( 'edit_pages' ) ) {
			return true;
		}

		return new WP_Error(
			'rest_forbidden',
			__( 'Permission denied.', 'elementify-addons-for-elementor' ),
			[ 'status' => rest_authorization_required_code() ]
		);
	}
}
