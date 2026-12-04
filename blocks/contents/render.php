<?php
/**
 * Contents block: links to the second-level headings of the current post.
 *
 * The behaviour (current section, mobile collapse) is added by the Contents
 * component in assets/src/js/components/Contents.ts. Without JavaScript the
 * panel stays open and the links still work.
 *
 * @package DarkMatter_Next
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused).
 * @var WP_Block $block      Block instance.
 */

use DarkMatter_Next\Contents;

$dmn_post_id  = (int) ( $block->context['postId'] ?? get_the_ID() );
$dmn_title    = (string) ( $attributes['title'] ?? '' );
$dmn_headings = Contents::get_instance()->get_headings( $dmn_post_id );

if ( empty( $dmn_headings ) ) {
	// The editor previews the block outside a post, so give it something to show.
	if ( ! defined( 'REST_REQUEST' ) || ! REST_REQUEST ) {
		return;
	}
	$dmn_headings = array( 'headings' => esc_html__( 'The post’s headings appear here.', 'darkmatter-next' ) );
}
?>
<aside <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<details class="dm-contents__panel" open>
		<summary class="dm-contents__title"><?php echo esc_html( $dmn_title ); ?></summary>
		<nav aria-label="<?php echo esc_attr( $dmn_title ); ?>">
			<ul class="dm-contents__list">
				<?php foreach ( $dmn_headings as $dmn_id => $dmn_text ) : ?>
					<li><a href="#<?php echo esc_attr( $dmn_id ); ?>"><?php echo esc_html( $dmn_text ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</nav>
	</details>
</aside>
