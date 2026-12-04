<?php
/**
 * Functions file for DarkMatter Next.
 *
 * @package DarkMatter_Next
 * @since   DarkMatter Next 1.0.0
 */

use DarkMatter_Next\Theme;

define('DMN_THEME_PATH', get_template_directory());
define('DMN_THEME_URL', get_template_directory_uri());

require_once DMN_THEME_PATH . '/include/helpers/autoloader.php';

if (! function_exists('darkmatter_next_setup')) {
  /**
	 * Theme Main setup function.
	 *
	 * @return void
	 */
    function darkmatter_next_setup() {
        Theme::get_instance();
    }
}
darkmatter_next_setup();

if (! function_exists('dmn_load_textdomain')) {
  /**
	 * Load the textdomain from template-dir/languages
	 *
	 * @return void
	 */
    function dmn_load_textdomain() {
        load_theme_textdomain('darkmatter-next', false, DMN_THEME_PATH . '/assets/lang');
    }
}
add_action('after_setup_theme', 'dmn_load_textdomain');
