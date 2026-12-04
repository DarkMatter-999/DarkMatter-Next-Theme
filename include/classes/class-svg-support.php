<?php
/**
 * SVG upload support.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Allows SVG files in the media library.
 */
class Svg_Support {

	use Singleton;

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_filter( 'mime_types', array( $this, 'add_mime_type' ) );
	}

	/**
	 * Add the SVG mime type.
	 *
	 * @param array $types Mime types keyed by extension.
	 * @return array
	 */
	public function add_mime_type( $types ) {
		$types['svg'] = 'image/svg+xml';

		return $types;
	}
}
