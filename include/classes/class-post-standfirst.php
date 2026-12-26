<?php
/**
 * The standfirst under a post's title.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Without a written excerpt, WordPress cuts one from the body, which would put
 * the first paragraph on the page twice. The standfirst shows written ones only.
 */
class Post_Standfirst {

	use Singleton;

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_filter( 'render_block_core/post-excerpt', array( $this, 'only_written_excerpt' ), 10, 2 );
	}

	/**
	 * Drop the post header's excerpt when nobody wrote one.
	 *
	 * @param string $content Rendered block markup.
	 * @param array  $block   Parsed block.
	 * @return string
	 */
	public function only_written_excerpt( string $content, array $block ): string {
		$is_standfirst = 'dm-post__excerpt' === ( $block['attrs']['className'] ?? '' );

		return $is_standfirst && ! has_excerpt() ? '' : $content;
	}
}
