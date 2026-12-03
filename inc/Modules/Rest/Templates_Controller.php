<?php
/**
 * REST endpoints of the template library.
 *
 * @package ElementifyAddons\Modules\Rest
 * @since 1.0.0
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Rest;

use ElementifyAddons\Main;
use ElementifyAddons\Modules\Library\Manager;
use ElementifyAddons\Modules\Library\Source;
use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;

/**
 * `GET /elementify-addons-for-elementor/v1/templates` and
 * `GET /elementify-addons-for-elementor/v1/template/{id}` (users who can
 * edit posts or pages). Registered only while Elementor is active.
 */
class Templates_Controller extends Abstract_REST_Controller {

	/**
	 * {@inheritDoc}
	 */
	public function register_routes(): void {
		if ( ! class_exists( '\Elementor\TemplateLibrary\Source_Base' ) ) {
			return;
		}

		register_rest_route(
			self::NAMESPACE,
			'/templates',
			[
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => [ $this, 'get_templates' ],
				'permission_callback' => [ $this, 'edit_posts_permission' ],
				'args'                => [
					'category'     => [
						'description'       => 'Filter by category slug',
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					],
					'search'       => [
						'description'       => 'Search term',
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					],
					'type'         => [
						'description'       => 'Filter by template type',
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					],
					'force_update' => [
						'description' => 'Force refresh library cache',
						'type'        => 'boolean',
						'default'     => false,
					],
				],
			]
		);

		register_rest_route(
			self::NAMESPACE,
			'/template/(?P<id>\d+)',
			[
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => [ $this, 'get_template' ],
				'permission_callback' => [ $this, 'edit_posts_permission' ],
				'args'                => [
					'id' => [
						'required'          => true,
						'validate_callback' => static fn( $param ) => is_numeric( $param ) && (int) $param > 0,
						'sanitize_callback' => 'absint',
					],
				],
			]
		);
	}

	/**
	 * The template source (shared with the library manager).
	 *
	 * @return Source
	 */
	private function source(): Source {
		$manager = Main::instance()->get_instance_of( Manager::class );

		return $manager instanceof Manager ? $manager->source() : new Source();
	}

	/**
	 * Retrieves a list of templates from the remote library.
	 *
	 * This endpoint retrieves a list of templates from the remote library, filtered by type, category, and search.
	 *
	 * @param WP_REST_Request $request The request object.
	 * @return WP_REST_Response The response object.
	 */
	public function get_templates( WP_REST_Request $request ): WP_REST_Response {
		try {
			$force_update = (bool) $request->get_param( 'force_update' );

			if ( $force_update ) {
				Source::clear_cache();
			}

			$library_data = $this->source()->get_library_data( $force_update );

			$templates = ! empty( $library_data['templates'] ) && is_array( $library_data['templates'] )
				? $library_data['templates']
				: [];

			$type_tags = $this->source()->get_type_tags();

			$type     = $request->get_param( 'type' );
			$category = $request->get_param( 'category' );
			$search   = $request->get_param( 'search' );

			// Filter by type.
			if ( $type && 'all' !== $type ) {
				$templates = array_filter( $templates, static fn( $t ) => ( $t['type'] ?? '' ) === $type );
			}

			// Filter by category.
			if ( $category && 'all' !== $category ) {
				$templates = array_filter(
					$templates,
					static fn( $t ) => ! empty( $t['categories'] ) && in_array( $category, (array) $t['categories'], true )
				);
			}

			// Search in title or tags.
			if ( $search ) {
				$search_lower = strtolower( $search );
				$templates    = array_filter(
					$templates,
					static function ( $t ) use ( $search_lower ) {
						$title = strtolower( $t['title'] ?? '' );
						$tags  = array_map( 'strtolower', (array) ( $t['tags'] ?? [] ) );
						return str_contains( $title, $search_lower ) || in_array( $search_lower, $tags, true );
					}
				);
			}

			return rest_ensure_response(
				[
					'success'   => true,
					'data'      => array_values( $templates ),
					'type_tags' => $type_tags,
				]
			);
		} catch ( \Exception $e ) {
			return new WP_REST_Response(
				[
					'success'   => false,
					'message'   => $e->getMessage(),
					'data'      => [],
					'type_tags' => [],
				],
				500
			);
		}
	}

	/**
	 * Retrieves a single template item from the remote library.
	 *
	 * @param WP_REST_Request $request The request object.
	 * @return WP_REST_Response|WP_Error The template item, or an error response on failure.
	 */
	public function get_template( WP_REST_Request $request ): WP_REST_Response|WP_Error {
		$id       = $request->get_param( 'id' );
		$template = $this->source()->request_template_data( $id );

		if ( empty( $template ) ) {
			return new WP_Error(
				'rest_not_found',
				__( 'Template not found.', 'elementify-addons-for-elementor' ),
				[ 'status' => 404 ]
			);
		}

		return rest_ensure_response(
			[
				'success' => true,
				'data'    => $template,
			]
		);
	}
}
