<?php
/**
 * Search results drawn by the Static Interactivity plugin.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * The plugin draws search results in the browser from the markup of the Query
 * Loop, rendered with one sample post. That leaves out the "No Results" blocks,
 * so this hands them over, with the translated words the script needs.
 */
class Static_Search {

	use Singleton;

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_filter( 'dm_si_search_template_html', array( $this, 'add_search_markup' ), 10, 2 );
		add_filter( 'dm_si_client_settings', array( $this, 'add_dialog_setting' ) );
	}

	/**
	 * Tell the search dialog to search the plugin's index: a static copy of the
	 * site has no REST API for it to ask.
	 *
	 * @param array $settings The plugin's front-end settings.
	 * @return array
	 */
	public function add_dialog_setting( array $settings ): array {
		if ( Static_Interactivity::is_enabled() ) {
			$settings['dmn_dialog'] = true;
		}

		return $settings;
	}

	/**
	 * Append an inert <template> the theme's script reads. Its presence is also
	 * what switches that script on.
	 *
	 * @param string $html  Rendered Query Loop.
	 * @param array  $block Parsed Query Loop block.
	 * @return string
	 */
	public function add_search_markup( string $html, array $block ): string {
		if ( ! Static_Interactivity::is_enabled() ) {
			return $html;
		}

		$strings = array(
			'heading'    => __( 'Results for', 'darkmatter-next' ),
			/* translators: %s: number of results. */
			'count-one'  => _n( '%s result found', '%s results found', 1, 'darkmatter-next' ),
			/* translators: %s: number of results. */
			'count-many' => _n( '%s result found', '%s results found', 2, 'darkmatter-next' ),
		);

		$attributes = '';
		foreach ( $strings as $name => $value ) {
			$attributes .= ' data-' . $name . '="' . esc_attr( $value ) . '"';
		}

		return $html . '<template data-dmn-search' . $attributes . '><div class="dm-archive__body">' . $this->render_no_results( $block ) . '</div></template>';
	}

	/**
	 * Render the blocks inside the first "No Results" block.
	 *
	 * @param array $block Parsed block to search.
	 * @return string
	 */
	private function render_no_results( array $block ): string {
		foreach ( $block['innerBlocks'] ?? array() as $inner ) {
			if ( 'core/query-no-results' === ( $inner['blockName'] ?? '' ) ) {
				return implode( '', array_map( 'render_block', $inner['innerBlocks'] ) );
			}

			$found = $this->render_no_results( $inner );
			if ( '' !== $found ) {
				return $found;
			}
		}

		return '';
	}
}
