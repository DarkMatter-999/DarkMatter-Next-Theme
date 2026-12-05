<?php
/**
 * Year labels for the archive list.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Query Loop cannot group posts, so this adds a year label before the first
 * post of each year in a Post Template that uses the "Archive" block style.
 * The query itself is untouched, so ordering and pagination stay correct. On
 * the first page the latest post is shown as a large card above the groups,
 * so it is left out of them.
 */
class Year_Groups {

	use Singleton;

	/**
	 * Class that the "Archive" block style puts on the Post Template.
	 */
	const STYLE_CLASS = 'is-style-dm-archive';

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_filter( 'render_block_core/post-template', array( $this, 'add_labels' ), 10, 2 );
	}

	/**
	 * Insert a year label before the first post of each year.
	 *
	 * @param string              $content Rendered Post Template markup.
	 * @param array<string,mixed> $block   Parsed block.
	 * @return string
	 */
	public function add_labels( string $content, array $block ): string {
		if ( ! str_contains( $block['attrs']['className'] ?? '', self::STYLE_CLASS ) ) {
			return $content;
		}

		// The first chunk is the opening <ul>; every other chunk starts at a post.
		$chunks = preg_split( '/(?=<li class="wp-block-post )/', $content );
		if ( ! is_array( $chunks ) || count( $chunks ) < 2 ) {
			return $content;
		}
		$opening = array_shift( $chunks );
		$latest  = is_paged() ? '' : (string) array_shift( $chunks );

		$years = array();
		foreach ( $chunks as $chunk ) {
			$years[] = $this->year_of( $chunk );
		}

		$output = '';
		foreach ( $chunks as $index => $chunk ) {
			if ( 0 === $index || $years[ $index ] !== $years[ $index - 1 ] ) {
				$output .= $this->label( $years[ $index ], $this->run_length( $years, $index ) );
			}
			$output .= $chunk;
		}

		return $opening . $latest . $output;
	}

	/**
	 * The year a post chunk was published in.
	 *
	 * @param string $chunk Markup of one post.
	 * @return string
	 */
	private function year_of( string $chunk ): string {
		if ( ! preg_match( '/\bpost-(\d+)\b/', $chunk, $found ) ) {
			return '';
		}
		return (string) get_the_date( 'Y', (int) $found[1] );
	}

	/**
	 * How many posts in a row share the year at an index.
	 *
	 * @param string[] $years Year of each post, in order.
	 * @param int      $start Index the run starts at.
	 * @return int
	 */
	private function run_length( array $years, int $start ): int {
		$length = 1;
		while ( isset( $years[ $start + $length ] ) && $years[ $start + $length ] === $years[ $start ] ) {
			++$length;
		}
		return $length;
	}

	/**
	 * Markup of one year label. The row count lets CSS span the label across
	 * its posts, which is what keeps it in place while they scroll.
	 *
	 * @param string $year  Year to show.
	 * @param int    $count Number of posts in the group.
	 * @return string
	 */
	private function label( string $year, int $count ): string {
		return sprintf(
			'<li class="dm-year" style="--dm-year-rows:%1$d"><p class="dm-year__label">%2$s</p></li>',
			$count,
			esc_html( $year )
		);
	}
}
