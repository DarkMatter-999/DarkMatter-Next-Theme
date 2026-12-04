<?php
/**
 * Theme icons.
 *
 * @package DarkMatter_Next
 */

namespace DarkMatter_Next;

use DarkMatter_Next\Traits\Singleton;

/**
 * Registers the theme's icons with the core icon registry so they appear in the
 * Icon block's picker. Icons already in core (arrows, search, menu) are not repeated.
 */
class Icons {

	use Singleton;

	/**
	 * Icon collection slug.
	 *
	 * @var string
	 */
	private const COLLECTION = 'darkmatter-next';

	/**
	 * Icons provided by the theme: slug => label. Files live in assets/icons/.
	 *
	 * @return array<string,string>
	 */
	private function get_icons(): array {
		return array(
			'close' => __( 'Close', 'darkmatter-next' ),
			'heart' => __( 'Heart', 'darkmatter-next' ),
		);
	}

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function __construct() {
		add_action( 'init', array( $this, 'register' ) );
	}

	/**
	 * Register the collection and its icons.
	 *
	 * @return void
	 */
	public function register(): void {
		if ( ! function_exists( 'wp_register_icon_collection' ) ) {
			return;
		}

		wp_register_icon_collection(
			self::COLLECTION,
			array( 'label' => __( 'DarkMatter Next', 'darkmatter-next' ) )
		);

		foreach ( $this->get_icons() as $slug => $label ) {
			wp_register_icon(
				self::COLLECTION . '/' . $slug,
				array(
					'label'     => $label,
					'file_path' => get_theme_file_path( "assets/icons/{$slug}.svg" ),
				)
			);
		}
	}
}
