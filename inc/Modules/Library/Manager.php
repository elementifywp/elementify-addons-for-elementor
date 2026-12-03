<?php
/**
 * Elementify Addons Library Manager
 *
 * @package ElementifyAddons\Modules\Library
 * @since 1.0.0
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Library;

use ElementifyAddons\Contracts\Interfaces\Registrable;
use ElementifyAddons\Contracts\Traits\Legacy_Instance;

defined( 'ABSPATH' ) || exit;

/**
 * Elementify Addons Library Manager
 *
 * @since 1.0.0
 */
class Manager implements Registrable {
	use Legacy_Instance;

	/**
	 * Template source, created on first use (it extends an Elementor class).
	 *
	 * @var Source|null
	 */
	private ?Source $source = null;

	/**
	 * {@inheritDoc}
	 *
	 * Everything here needs Elementor, which loads after this plugin, so
	 * the hooks are added once Elementor has initialised.
	 */
	public function register_hooks(): void {
		add_action( 'elementor/init', [ $this, 'setup_hooks' ] );
	}

	/**
	 * Sets up the hooks for the class (on `elementor/init`).
	 *
	 * The AJAX handler checks capabilities itself, and the editor footer
	 * only renders for logged-in users. The REST routes are in
	 * Rest\Templates_Controller.
	 *
	 * @since 1.0.0
	 * @return void
	 */
	public function setup_hooks(): void {
		add_action( 'elementor/editor/footer', [ $this, 'add_modal_container' ] );
		add_action( 'wp_ajax_eae_insert_template', [ $this, 'ajax_insert_template' ] );
	}

	/**
	 * The template source.
	 *
	 * @return Source
	 */
	public function source(): Source {
		if ( null === $this->source ) {
			$this->source = new Source();
		}

		return $this->source;
	}

	/**
	 * Prints the modal container to the page.
	 *
	 * This function is hooked onto the `elementor/editor/footer` action and is
	 * responsible for printing the HTML container for the modal.
	 *
	 * @since 1.0.0
	 */
	public function add_modal_container(): void {
		echo '<div id="eae-modal-root"></div>';
	}

	/**
	 * AJAX endpoint to insert template data into an Elementor document.
	 *
	 * This endpoint is used to insert a template's content into an Elementor document.
	 *
	 * The data is passed via the 'options' parameter, which should include the following keys:
	 * - 'editor_post_id': The ID of the Elementor document's post.
	 * - 'data': The template data, which should include the 'content' key.
	 *
	 * The endpoint returns the inserted elements in the response, as well as the document's config.
	 *
	 * @since 1.0.0
	 */
	public function ajax_insert_template(): void {
		check_ajax_referer( 'eti_nonce', 'nonce' );

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( [ 'message' => __( 'Insufficient permissions.', 'elementify-addons-for-elementor' ) ] );
		}

		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON payload: decoded, then each field is validated below.
		$options = json_decode( wp_unslash( $_POST['options'] ?? '' ), true );

		if ( ! is_array( $options ) || empty( $options['editor_post_id'] ) ) {
			wp_send_json_error( [ 'message' => __( 'Invalid or missing data.', 'elementify-addons-for-elementor' ) ] );
		}

		$post_id = absint( $options['editor_post_id'] );
		if ( ! get_post( $post_id ) ) {
			wp_send_json_error( [ 'message' => __( 'Post not found.', 'elementify-addons-for-elementor' ) ] );
		}

		// The user must be able to edit this post, not just posts in general.
		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			wp_send_json_error( [ 'message' => __( 'Insufficient permissions.', 'elementify-addons-for-elementor' ) ] );
		}

		$elementor = elementify_addons_for_elementor_elementor();
		$elementor->db->switch_to_post( $post_id );

		$document = $elementor->documents->get( $post_id );
		if ( ! $document ) {
			wp_send_json_error( [ 'message' => __( 'Invalid Elementor document.', 'elementify-addons-for-elementor' ) ] );
		}

		try {
			$template_data = $this->source()->get_data( $options['data'] ?? [] );

			if ( empty( $template_data['content'] ) ) {
				wp_send_json_error( [ 'message' => __( 'Failed to fetch template data.', 'elementify-addons-for-elementor' ) ] );
			}

			$content = $template_data['content'];
			if ( is_string( $content ) ) {
				$content = json_decode( $content, true );
			}

			if ( empty( $content ) ) {
				wp_send_json_error( [ 'message' => __( 'Template content is empty.', 'elementify-addons-for-elementor' ) ] );
			}

			$elements_to_insert = $content['content'] ?? $content;

			if ( ! is_array( $elements_to_insert ) || empty( $elements_to_insert ) ) {
				wp_send_json_error( [ 'message' => __( 'Invalid template structure.', 'elementify-addons-for-elementor' ) ] );
			}

			// Returned to the editor, which adds them to the page; they are saved
			// when the user saves or publishes. This used to save them into the
			// post right away, so an import changed the live page even if the
			// user then left without publishing.
			$elements_to_insert = $this->generate_element_ids( $elements_to_insert );

			wp_send_json_success(
				[
					'message'  => __( 'Template imported successfully.', 'elementify-addons-for-elementor' ),
					'elements' => array_values( $elements_to_insert ),
					'config'   => [
						'document' => [
							'type'     => $document->get_name(),
							'settings' => $document->get_settings(),
						],
					],
				]
			);
		} catch ( \Exception $e ) {
			wp_send_json_error( [ 'message' => $e->getMessage() ] );
		}
	}

	/**
	 * Generate unique IDs for all elements in the given array.
	 *
	 * This function will loop through all elements in the given array and
	 * assign a unique ID to each of them. If an element has child
	 * elements, this function will also assign unique IDs to those
	 * child elements.
	 *
	 * @param array<mixed> $elements The array of elements to generate IDs for.
	 *
	 * @return array<mixed> The array of elements with unique IDs assigned.
	 */
	private function generate_element_ids( array $elements ): array {
		foreach ( $elements as &$element ) {
			$element['id'] = \Elementor\Utils::generate_random_string();

			if ( ! empty( $element['elements'] ) && is_array( $element['elements'] ) ) {
				$element['elements'] = $this->generate_element_ids( $element['elements'] );
			}
		}
		unset( $element );

		return $elements;
	}
}
