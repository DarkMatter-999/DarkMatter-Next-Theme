<?php
/**
 * Font preloading.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Preloads the two fonts every page shows above the fold, so text does not
 * reflow when they arrive after the first paint.
 */
class Font_Preload {

	use Singleton;

	/**
	 * Font files (inside assets/fonts) that every page needs at once.
	 */
	private const FILES = array(
		'bricolage-grotesque-variable.woff2',
		'instrument-sans-variable.woff2',
	);

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_filter( 'wp_preload_resources', array( $this, 'add_fonts' ) );
	}

	/**
	 * Add the fonts to the resources WordPress preloads in the head.
	 *
	 * @param array $resources Resources to preload.
	 * @return array
	 */
	public function add_fonts( array $resources ): array {
		foreach ( self::FILES as $file ) {
			$resources[] = array(
				'href'        => get_theme_file_uri( "assets/fonts/{$file}" ),
				'as'          => 'font',
				'type'        => 'font/woff2',
				'crossorigin' => 'anonymous',
			);
		}
		return $resources;
	}
}
