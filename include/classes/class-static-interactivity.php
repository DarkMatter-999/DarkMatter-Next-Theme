<?php
/**
 * Opt-in for the Static Interactivity plugin.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Holds the site owner's choice to use the theme's look for the Static
 * Interactivity plugin (search and comments on static exports). Everything that
 * adapts the theme to the plugin asks is_enabled() first, so nothing changes
 * until the owner opts in, or while the plugin is not active.
 */
class Static_Interactivity {

	use Singleton;

	/**
	 * Name of the opt-in option.
	 *
	 * @var string
	 */
	public const OPTION = 'darkmatter_next_static_interactivity';

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_action( 'init', array( $this, 'register_option' ) );
		add_filter( 'body_class', array( $this, 'add_body_class' ) );
	}

	/**
	 * Let the stylesheet know it may restyle what the plugin draws.
	 *
	 * @param string[] $classes Body classes.
	 * @return string[]
	 */
	public function add_body_class( array $classes ): array {
		if ( self::is_enabled() ) {
			$classes[] = 'dm-static-interactivity';
		}

		return $classes;
	}

	/**
	 * Register the option so the Theme Settings page can save it over REST.
	 *
	 * @return void
	 */
	public function register_option(): void {
		register_setting(
			'options',
			self::OPTION,
			array(
				'type'              => 'boolean',
				'default'           => false,
				'show_in_rest'      => true,
				'sanitize_callback' => 'absint',
			)
		);
	}

	/**
	 * Whether the plugin is active.
	 *
	 * @return bool
	 */
	public static function is_available(): bool {
		return class_exists( '\DM_Static_Interactivity\Plugin' );
	}

	/**
	 * Whether the theme should adapt to the plugin.
	 *
	 * @return bool
	 */
	public static function is_enabled(): bool {
		return self::is_available() && (bool) get_option( self::OPTION, false );
	}
}
