<?php
/**
 * Search results page touches.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Two things Query Loop cannot do on a search page: underline the words that
 * matched in the title and excerpt, and set the heading as "Results for" in a
 * thin weight with the searched text in bold.
 */
class Search_Results {

	use Singleton;

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_filter( 'render_block_core/post-title', array( $this, 'mark_matches' ) );
		add_filter( 'render_block_core/post-excerpt', array( $this, 'mark_matches' ) );
		add_filter( 'render_block_core/query-title', array( $this, 'split_title' ) );
	}

	/**
	 * Wrap each searched word in a <mark>, in text only (never inside a tag or
	 * an HTML entity).
	 *
	 * @param string $content Rendered block markup.
	 * @return string
	 */
	public function mark_matches( string $content ): string {
		$words = $this->words();
		if ( ! is_search() || ! $words ) {
			return $content;
		}

		$pattern = '/(' . implode( '|', array_map( fn( $word ) => preg_quote( $word, '/' ), $words ) ) . ')/iu';
		$parts   = preg_split( '/(<[^>]*>|&[#\w]+;)/', $content, -1, PREG_SPLIT_DELIM_CAPTURE );
		if ( ! is_array( $parts ) ) {
			return $content;
		}

		foreach ( $parts as $index => $part ) {
			if ( '' === $part || '<' === $part[0] || '&' === $part[0] ) {
				continue;
			}
			$parts[ $index ] = preg_replace( $pattern, '<mark class="dm-hit">$1</mark>', $part );
		}
		return implode( '', $parts );
	}

	/**
	 * Heading: "Results for" thin, the searched text bold. With nothing
	 * searched it reads "Search the site".
	 *
	 * @param string $content Rendered block markup.
	 * @return string
	 */
	public function split_title( string $content ): string {
		if ( ! is_search() ) {
			return $content;
		}

		$query = get_search_query();
		$title = '' === $query
			? esc_html__( 'Search', 'darkmatter-next' ) . ' <strong>' . esc_html__( 'the site', 'darkmatter-next' ) . '</strong>'
			: esc_html__( 'Results for', 'darkmatter-next' ) . ' <strong>&ldquo;' . $query . '&rdquo;</strong>';

		return (string) preg_replace( '/>[^<]*(?=<\/h\d>)/', '>' . str_replace( '$', '\$', $title ), $content, 1 );
	}

	/**
	 * The words of the current search.
	 *
	 * @return string[]
	 */
	private function words(): array {
		$words = preg_split( '/\s+/', trim( get_search_query( false ) ), -1, PREG_SPLIT_NO_EMPTY );
		return is_array( $words ) ? $words : array();
	}
}
