<?php
/**
 * Theme settings page.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Adds Appearance > Theme Settings. The page is a TypeScript app with a section
 * per feature. The glass effect section saves into the site's global styles, so
 * no PHP stores or prints those values.
 */
class Theme_Settings {

	use Singleton;

	/**
	 * Admin page slug.
	 *
	 * @var string
	 */
	private const SLUG = 'darkmatter-next-settings';

	/**
	 * Hook suffix returned when the page is registered.
	 *
	 * @var string
	 */
	private $hook_suffix = '';

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_action( 'admin_menu', array( $this, 'add_page' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue' ) );
	}

	/**
	 * Add the page under Appearance.
	 *
	 * @return void
	 */
	public function add_page(): void {
		$this->hook_suffix = (string) add_theme_page(
			__( 'Theme Settings', 'darkmatter-next' ),
			__( 'Theme Settings', 'darkmatter-next' ),
			'edit_theme_options',
			self::SLUG,
			array( $this, 'render' )
		);
	}

	/**
	 * Print the mount point for the settings app.
	 *
	 * @return void
	 */
	public function render(): void {
		printf(
			'<div class="wrap"><div id="dmn-theme-settings" data-static-interactivity="%d"></div></div>',
			(int) Static_Interactivity::is_available()
		);
	}

	/**
	 * Load the app, its styles and the theme's design tokens on this page only.
	 *
	 * @param string $hook Current admin page hook suffix.
	 * @return void
	 */
	public function enqueue( string $hook ): void {
		if ( $hook !== $this->hook_suffix ) {
			return;
		}

		$assets = Assets::get_instance();
		$assets->enqueue_entry( 'assets/src/css/theme-settings.scss', 'theme-settings-css', array(), false );
		$assets->enqueue_entry( 'assets/src/js/theme-settings.tsx', 'theme-settings-js', array(), true );

		// The preview reads the same tokens as the site, including saved overrides.
		wp_enqueue_style( 'wp-components' );
		wp_add_inline_style( 'wp-components', wp_get_global_stylesheet( array( 'variables' ) ) );
	}
}
