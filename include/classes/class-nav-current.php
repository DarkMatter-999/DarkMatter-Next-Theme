<?php
/**
 * Current-page state for custom navigation links.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;
use WP_HTML_Tag_Processor;

/**
 * Core only marks a Navigation link as current when it points at a page or
 * post type by ID. Links entered as a plain URL never get aria-current, so
 * this adds it when the link's path is the page being viewed.
 */
class Nav_Current {

	use Singleton;

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_filter( 'render_block_core/navigation-link', array( $this, 'mark_current' ), 10, 2 );
	}

	/**
	 * Add aria-current="page" to a custom link that matches the request.
	 *
	 * @param string              $content Rendered link markup.
	 * @param array<string,mixed> $block   Parsed block.
	 * @return string
	 */
	public function mark_current( string $content, array $block ): string {
		$attrs = $block['attrs'] ?? array();
		if ( 'custom' !== ( $attrs['kind'] ?? '' ) || empty( $attrs['url'] ) ) {
			return $content;
		}

		// Links with a query string (such as the search filters) are marked by a script.
		if ( wp_parse_url( $attrs['url'], PHP_URL_QUERY ) ) {
			return $content;
		}

		$link    = trailingslashit( (string) wp_parse_url( home_url( $attrs['url'] ), PHP_URL_PATH ) );
		$request = trailingslashit( (string) wp_parse_url( home_url( add_query_arg( array() ) ), PHP_URL_PATH ) );
		if ( $link !== $request ) {
			return $content;
		}

		$tags = new WP_HTML_Tag_Processor( $content );
		if ( $tags->next_tag( 'li' ) ) {
			$tags->add_class( 'current-menu-item' );
		}
		if ( $tags->next_tag( 'a' ) ) {
			$tags->set_attribute( 'aria-current', 'page' );
		}
		return $tags->get_updated_html();
	}
}
