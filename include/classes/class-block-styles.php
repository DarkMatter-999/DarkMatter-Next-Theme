<?php
/**
 * Block style variations.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Registers the style variations that extend core blocks. The CSS for each
 * variation lives in assets/src/css (is-style-dm-*).
 */
class Block_Styles {

	use Singleton;

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_action( 'init', array( $this, 'register' ) );
	}

	/**
	 * Style variations: block name => slug => label.
	 *
	 * @return array<string,array<string,string>>
	 */
	private function get_styles(): array {
		return array(
			'core/button'        => array(
				'dm-glass' => __( 'Glass', 'darkmatter-next' ),
				'dm-arrow' => __( 'Arrow', 'darkmatter-next' ),
			),
			'core/group'         => array(
				'dm-glass' => __( 'Glass', 'darkmatter-next' ),
			),
			'core/paragraph'     => array(
				'dm-lead' => __( 'Lead', 'darkmatter-next' ),
			),
			'core/post-template' => array(
				'dm-archive' => __( 'Archive', 'darkmatter-next' ),
			),
			'core/navigation'    => array(
				'dm-arrows' => __( 'Arrow links', 'darkmatter-next' ),
			),
		);
	}

	/**
	 * Register every style variation.
	 *
	 * @return void
	 */
	public function register(): void {
		foreach ( $this->get_styles() as $block => $styles ) {
			foreach ( $styles as $name => $label ) {
				register_block_style(
					$block,
					array(
						'name'  => $name,
						'label' => $label,
					)
				);
			}
		}
	}
}
