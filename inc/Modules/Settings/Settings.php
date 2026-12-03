<?php
/**
 * Plugin settings management.
 *
 * @package ElementifyAddons\Modules\Settings
 */

declare( strict_types = 1 );

namespace ElementifyAddons\Modules\Settings;

use ElementifyAddons\Contracts\Interfaces\Registrable;

/**
 * Registers, sanitizes and reads the plugin settings.
 *
 * Everything lives in one option, `elementify-addons-for-elementor`: a
 * `{key: value}` object whose keys and defaults come from the widgets
 * registry (one boolean per widget) plus anything added through the
 * `elementify_addons_for_elementor_default_options` and
 * `elementify_addons_for_elementor_options_schema` filters.
 */
class Settings implements Registrable {

	/**
	 * Option name (unchanged since 1.0.0).
	 */
	public const OPTION = 'elementify-addons-for-elementor';

	/**
	 * Settings group.
	 */
	public const SETTING_GROUP = 'elementify_addons_for_elementor_settings';

	/**
	 * {@inheritDoc}
	 */
	public function register_hooks(): void {
		// On init, so the sanitize callback also applies to WP-CLI and cron.
		add_action( 'init', [ $this, 'register_settings' ] );
	}

	/**
	 * Register the option, so every update_option() call is sanitized.
	 *
	 * Saved through the plugin's own REST route (Rest\Settings_Controller),
	 * so it is not exposed on /wp/v2/settings.
	 *
	 * @return void
	 */
	public function register_settings(): void {
		register_setting(
			self::SETTING_GROUP,
			self::OPTION,
			[
				'type'              => 'object',
				'description'       => 'Elementify Addons for Elementor settings',
				'default'           => self::get_default_options(),
				'sanitize_callback' => [ self::class, 'sanitize_options' ],
				'show_in_rest'      => false,
			]
		);
	}

	/**
	 * Default value of every setting.
	 *
	 * @return array<string, mixed>
	 */
	public static function get_default_options(): array {
		$defaults = [];

		foreach ( Widgets::definitions() as $key => $definition ) {
			$defaults[ $key ] = $definition['default'];
		}

		/**
		 * Filters the default settings.
		 *
		 * @since 1.0.0
		 * @param array<string, mixed> $defaults Default values, keyed by setting.
		 */
		$defaults = apply_filters( 'elementify_addons_for_elementor_default_options', $defaults );

		return is_array( $defaults ) ? $defaults : [];
	}

	/**
	 * JSON schema of the settings (used for REST validation and sanitizing).
	 *
	 * @return array<string, mixed>
	 */
	public static function get_settings_schema(): array {
		$defaults   = self::get_default_options();
		$properties = [];

		foreach ( Widgets::get_widgets() as $key => $widget ) {
			$properties[ $key ] = [
				'type'        => 'boolean',
				/* translators: %s: widget name. */
				'description' => sprintf( __( 'Enable the %s widget.', 'elementify-addons-for-elementor' ), $widget['label'] ),
				'default'     => (bool) ( $defaults[ $key ] ?? true ),
			];
		}

		/**
		 * Filters the settings schema properties.
		 *
		 * @since 1.0.0
		 * @param array<string, array<string, mixed>> $properties Schema of each setting, keyed by setting.
		 */
		$properties = apply_filters( 'elementify_addons_for_elementor_options_schema', $properties );

		return [
			'$schema'    => 'http://json-schema.org/draft-04/schema#',
			'type'       => 'object',
			'properties' => is_array( $properties ) ? $properties : [],
		];
	}

	/**
	 * Get the saved settings, completed with their defaults.
	 *
	 * @param string $key Optional. A single setting to return. Omit to get all.
	 * @return mixed The setting's value (false for an unknown key), or every setting.
	 */
	public static function get_options( string $key = '' ): mixed {
		$options  = get_option( self::OPTION, [] );
		$defaults = self::get_default_options();
		$options  = is_array( $options ) ? $options : [];

		if ( '' !== $key ) {
			return $options[ $key ] ?? ( $defaults[ $key ] ?? false );
		}

		$merged = array_merge( $defaults, $options );

		// Settings whose default is a boolean are always returned as booleans.
		foreach ( $merged as $option_key => $value ) {
			if ( isset( $defaults[ $option_key ] ) && is_bool( $defaults[ $option_key ] ) ) {
				$merged[ $option_key ] = (bool) $value;
			}
		}

		return $merged;
	}

	/**
	 * Update some or all settings. Keys not given keep their saved value.
	 *
	 * @param string|array<string, mixed> $key_or_data A single setting, or key => value pairs.
	 * @param mixed                       $value       The value, when $key_or_data is a single setting.
	 * @return bool Whether the option changed.
	 */
	public static function update_options( $key_or_data, $value = null ): bool {
		$data = is_array( $key_or_data ) ? $key_or_data : [ (string) $key_or_data => $value ];

		return update_option( self::OPTION, array_merge( self::get_options(), $data ) );
	}

	/**
	 * Sanitize callback of the option: keeps known settings only, each
	 * cast to its schema type, and fills in the defaults.
	 *
	 * @param mixed $value Raw option value.
	 * @return array<string, mixed>
	 */
	public static function sanitize_options( $value ): array {
		$defaults = self::get_default_options();

		if ( ! is_array( $value ) ) {
			return $defaults;
		}

		$properties = self::get_settings_schema()['properties'];
		$sanitized  = [];

		foreach ( $defaults as $key => $default ) {
			if ( ! array_key_exists( $key, $value ) ) {
				$sanitized[ $key ] = $default;
				continue;
			}

			$sanitized[ $key ] = self::sanitize_option( $value[ $key ], $properties[ $key ] ?? [], $default );
		}

		return $sanitized;
	}

	/**
	 * Sanitize one setting from its schema (falls back to the type of its default).
	 *
	 * @param mixed                $value   Raw value.
	 * @param array<string, mixed> $schema  The setting's schema.
	 * @param mixed                $fallback The setting's default.
	 * @return mixed
	 */
	private static function sanitize_option( $value, array $schema, $fallback ) {
		$type = $schema['type'] ?? gettype( $fallback );

		switch ( $type ) {
			case 'boolean':
				$value = filter_var( $value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE );
				return null === $value ? (bool) $fallback : $value;

			case 'integer':
				return is_numeric( $value ) ? (int) $value : $fallback;

			case 'number':
			case 'double':
				return is_numeric( $value ) ? (float) $value : $fallback;

			case 'string':
				$value = is_scalar( $value ) ? sanitize_text_field( (string) $value ) : $fallback;
				if ( isset( $schema['enum'] ) && ! in_array( $value, (array) $schema['enum'], true ) ) {
					return $fallback;
				}
				return $value;

			case 'array':
			case 'object':
				return is_array( $value ) ? $value : $fallback;

			default:
				return $fallback;
		}
	}
}
