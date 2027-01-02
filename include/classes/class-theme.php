<?php
/**
 * Main Theme File
 *
 * Boots the theme's feature classes. Each feature registers its own hooks.
 *
 * @package DarkMatter_Next
 **/

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Main Theme class.
 *
 * @since 1.0.0
 **/
class Theme {

	use Singleton;

	/**
	 * Boot every feature.
	 *
	 * @return void
	 */
	public function __construct() {
		Assets::get_instance();
		Block_Styles::get_instance();
		Contents::get_instance();
		Font_Preload::get_instance();
		Icons::get_instance();
		Nav_Current::get_instance();
		Post_Standfirst::get_instance();
		Search_Results::get_instance();
		Static_Interactivity::get_instance();
		Static_Search::get_instance();
		Theme_Settings::get_instance();
		Year_Groups::get_instance();
	}
}
