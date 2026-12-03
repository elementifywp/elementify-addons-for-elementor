<?php
/**
 * REST endpoint for the plugin settings.
 *
 * @package ElementifyAddons\Modules\Rest
 * @since 1.0.0
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Rest;

use ElementifyAddons\Contracts\Traits\Legacy_Instance;
use ElementifyAddons\Modules\Settings\Settings;
use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;

/**
 * `GET|POST|PUT|PATCH /elementify-addons-for-elementor/v1/settings`
 * (administrators only).
 */
class Settings_Controller extends Abstract_REST_Controller {
	use Legacy_Instance;

	/**
	 * {@inheritDoc}
	 *
	 * @var string
	 */
	protected $rest_base = 'settings';

	/**
	 * {@inheritDoc}
	 */
	public function register_routes(): void {
		register_rest_route(
			self::NAMESPACE,
			'/' . $this->rest_base,
			[
				[
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => [ $this, 'get_item' ],
					'permission_callback' => [ $this, 'get_item_permissions_check' ],
					'args'                => [
						'context' => $this->get_context_param( [ 'default' => 'view' ] ),
					],
				],
				[
					'methods'             => WP_REST_Server::EDITABLE,
					'callback'            => [ $this, 'update_item' ],
					'permission_callback' => [ $this, 'update_item_permissions_check' ],
					'args'                => $this->get_endpoint_args_for_item_schema( WP_REST_Server::EDITABLE ),
				],
				'schema' => [ $this, 'get_public_item_schema' ],
			]
		);
	}

	/**
	 * Pre-1.1 permission helper.
	 *
	 * @deprecated 1.1.0 Use edit_posts_permission().
	 * @return bool
	 */
	public function check_permissions(): bool {
		return current_user_can( 'edit_posts' );
	}

	/**
	 * Whether the request may read the settings.
	 *
	 * @param WP_REST_Request $request Full details about the request.
	 * @return true|WP_Error
	 */
	public function get_item_permissions_check( $request ) {
		return $this->manage_options_permission();
	}

	/**
	 * Whether the request may change the settings.
	 *
	 * @param WP_REST_Request $request Full details about the request.
	 * @return true|WP_Error
	 */
	public function update_item_permissions_check( $request ) {
		return $this->manage_options_permission();
	}

	/**
	 * The settings.
	 *
	 * @param WP_REST_Request|null $request Full details about the request (unused).
	 * @return WP_REST_Response|WP_Error
	 */
	public function get_item( $request = null ) {
		$value = rest_sanitize_value_from_schema( Settings::get_options(), $this->get_item_schema() );

		if ( ! is_array( $value ) ) {
			return new WP_Error(
				'rest_invalid_stored_value',
				__( 'The settings data could not be sanitized.', 'elementify-addons-for-elementor' ),
				[ 'status' => 500 ]
			);
		}

		return new WP_REST_Response( $value, 200 );
	}

	/**
	 * Update the settings given in the request. Settings left out keep
	 * their saved value, so a single switch can be saved on its own.
	 *
	 * @param WP_REST_Request $request Full details about the request.
	 * @return WP_REST_Response|WP_Error The settings after the update.
	 */
	public function update_item( $request ) {
		$schema = $this->get_item_schema();
		$params = array_intersect_key( $request->get_params(), $schema['properties'] );

		$valid = rest_validate_value_from_schema( $params, $schema );
		if ( is_wp_error( $valid ) ) {
			return new WP_Error(
				'rest_invalid_params',
				__( 'Invalid settings data provided.', 'elementify-addons-for-elementor' ),
				[
					'status' => 400,
					'errors' => $valid->get_error_messages(),
				]
			);
		}

		$params = rest_sanitize_value_from_schema( $params, $schema );
		if ( is_wp_error( $params ) || ! is_array( $params ) ) {
			return new WP_Error(
				'rest_invalid_params',
				__( 'Invalid settings data provided.', 'elementify-addons-for-elementor' ),
				[ 'status' => 400 ]
			);
		}

		Settings::update_options( $params );

		return $this->get_item( $request );
	}

	/**
	 * {@inheritDoc}
	 *
	 * @return array<string, mixed>
	 */
	public function get_item_schema() {
		if ( $this->schema ) {
			return $this->schema;
		}

		$schema          = Settings::get_settings_schema();
		$schema['title'] = ELEMENTIFY_ADDONS_FOR_ELEMENTOR_NAME;

		/**
		 * Filters the REST schema of the settings.
		 *
		 * @since 1.0.0
		 * @param array<string, mixed> $schema Item schema data.
		 */
		$this->schema = apply_filters( 'elementify_addons_for_elementor_options_rest_schema', $schema );

		return $this->schema;
	}
}
