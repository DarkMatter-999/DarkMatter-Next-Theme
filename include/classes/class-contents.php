<?php
/**
 * Contents block and heading anchors.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;
use WP_HTML_Tag_Processor;

/**
 * Registers the Contents block (blocks/contents) and gives every heading in a
 * post an id, so the block's links have somewhere to go. The block and the
 * heading filter derive ids from the heading text with the same rule, in the
 * same order, so they always agree.
 */
class Contents {

	use Singleton;

	/**
	 * Ids handed out so far, per post, for the content being rendered.
	 *
	 * @var array<int,array<string,int>>
	 */
	private $used = array();

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_action( 'init', array( $this, 'register_block' ) );
		add_filter( 'the_content', array( $this, 'reset' ), 1 );
		add_filter( 'render_block_core/heading', array( $this, 'add_anchor' ) );
	}

	/**
	 * Register the block from its block.json.
	 *
	 * @return void
	 */
	public function register_block(): void {
		register_block_type( DMN_THEME_PATH . '/blocks/contents' );
	}

	/**
	 * Start a fresh set of ids whenever post content is rendered.
	 *
	 * @param string $content Post content.
	 * @return string
	 */
	public function reset( string $content ): string {
		$this->used = array();
		return $content;
	}

	/**
	 * The second-level headings of a post, as id => text.
	 *
	 * @param int $post_id Post ID.
	 * @return array<string,string>
	 */
	public function get_headings( int $post_id ): array {
		$post = get_post( $post_id );
		if ( ! $post ) {
			return array();
		}

		$used     = array();
		$headings = array();
		foreach ( $this->find_headings( parse_blocks( $post->post_content ) ) as $heading ) {
			$id = $this->unique_id( $heading['anchor'], $heading['text'], $used );
			if ( 2 === $heading['level'] && '' !== $id ) {
				$headings[ $id ] = $heading['text'];
			}
		}
		return $headings;
	}

	/**
	 * Give a heading an id unless it already has one.
	 *
	 * @param string $content Rendered heading.
	 * @return string
	 */
	public function add_anchor( string $content ): string {
		if ( ! is_singular() ) {
			return $content;
		}

		$post_id = (int) get_the_ID();
		if ( ! isset( $this->used[ $post_id ] ) ) {
			$this->used[ $post_id ] = array();
		}

		$tags = new WP_HTML_Tag_Processor( $content );
		if ( ! $tags->next_tag() ) {
			return $content;
		}

		$anchor = (string) $tags->get_attribute( 'id' );
		$id     = $this->unique_id( $anchor, $this->text_of( $content ), $this->used[ $post_id ] );
		if ( '' === $anchor && '' !== $id ) {
			$tags->set_attribute( 'id', $id );
		}
		return $tags->get_updated_html();
	}

	/**
	 * Every heading in a list of blocks, in document order, including nested ones.
	 *
	 * @param array<int,array<string,mixed>> $blocks Parsed blocks.
	 * @return array<int,array{level:int,anchor:string,text:string}>
	 */
	private function find_headings( array $blocks ): array {
		$found = array();
		foreach ( $blocks as $block ) {
			if ( 'core/heading' === $block['blockName'] ) {
				$found[] = array(
					'level'  => (int) ( $block['attrs']['level'] ?? 2 ),
					'anchor' => (string) ( $block['attrs']['anchor'] ?? '' ),
					'text'   => $this->text_of( $block['innerHTML'] ),
				);
			}
			$found = array_merge( $found, $this->find_headings( $block['innerBlocks'] ) );
		}
		return $found;
	}

	/**
	 * Plain text of some heading markup.
	 *
	 * @param string $html Heading markup.
	 * @return string
	 */
	private function text_of( string $html ): string {
		return trim( html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' ) );
	}

	/**
	 * The id for a heading: its own anchor, else a slug of its text, made unique within the post.
	 *
	 * @param string            $anchor Anchor set on the heading, if any.
	 * @param string            $text   Heading text.
	 * @param array<string,int> $used   Ids used so far (updated).
	 * @return string
	 */
	private function unique_id( string $anchor, string $text, array &$used ): string {
		$id = '' !== $anchor ? $anchor : sanitize_title( $text );
		if ( '' === $id ) {
			return '';
		}

		$count       = $used[ $id ] ?? 0;
		$used[ $id ] = $count + 1;
		return 0 === $count || '' !== $anchor ? $id : $id . '-' . ( $count + 1 );
	}
}
