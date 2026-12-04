<?php
/**
 * Glass effect settings page.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Adds Appearance > Glass effect, a page for the glass values that the Styles
 * screen cannot edit (blur and saturation). The page itself is a TypeScript app
 * that saves into the site's global styles, so no PHP stores or prints them.
 */
class Glass_Settings {

	use Singleton;

	/**
	 * Admin page slug.
	 *
	 * @var string
	 */
	private const SLUG = 'darkmatter-next-glass';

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
			__( 'Glass effect', 'darkmatter-next' ),
			__( 'Glass effect', 'darkmatter-next' ),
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
		echo '<div class="wrap"><div id="dmn-glass-settings"></div></div>';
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
		$assets->enqueue_entry( 'assets/src/css/glass-settings.scss', 'glass-settings-css', array(), false );
		$assets->enqueue_entry( 'assets/src/js/glass-settings.tsx', 'glass-settings-js', array(), true );

		// The preview reads the same tokens as the site, including saved overrides.
		wp_enqueue_style( 'wp-components' );
		wp_add_inline_style( 'wp-components', wp_get_global_stylesheet( array( 'variables' ) ) );
	}
}
