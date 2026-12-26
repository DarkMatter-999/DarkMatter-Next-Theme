<?php
/**
 * CLI test for the search markup handed to the Static Interactivity plugin.
 *
 * Run: php tests/php/test-static-search.php
 *
 * @package DarkMatter_Next
 */

// phpcs:ignoreFile -- This standalone CLI test deliberately stubs WordPress.

$GLOBALS['enabled'] = false;

function add_filter( ...$args ) {}
function get_option( $name, $fallback = false ) {
	return $GLOBALS['enabled'];
}
function __( $text ) {
	return $text;
}
function _n( $one, $many, $number ) {
	return 1 === $number ? $one : $many;
}
function esc_attr( $text ) {
	return htmlspecialchars( $text, ENT_QUOTES );
}
function render_block( $block ) {
	return $block['innerHTML'];
}

require_once __DIR__ . '/../../include/traits/trait-singleton.php';
require_once __DIR__ . '/../../include/classes/class-static-interactivity.php';
require_once __DIR__ . '/../../include/classes/class-static-search.php';

// Stand in for the activated plugin.
eval( 'namespace DM_Static_Interactivity; class Plugin {}' );

use DarkMatter_Next\Static_Search;

function check( $condition, $message ) {
	if ( ! $condition ) {
		throw new RuntimeException( $message );
	}
}

$search = ( new ReflectionClass( Static_Search::class ) )->newInstanceWithoutConstructor();
$block  = array(
	'blockName'   => 'core/query',
	'innerBlocks' => array(
		array(
			'blockName'   => 'core/group',
			'innerBlocks' => array(
				array(
					'blockName'   => 'core/query-no-results',
					'innerBlocks' => array( array( 'innerHTML' => '<p>Nothing</p>' ) ),
				),
			),
		),
	),
);

check( '<div></div>' === $search->add_search_markup( '<div></div>', $block ), 'Untouched without the opt-in.' );

$GLOBALS['enabled'] = true;
$html = $search->add_search_markup( '<div></div>', $block );

check( str_starts_with( $html, '<div></div><template data-dmn-search' ), 'Appended after the results markup.' );
check( str_contains( $html, '<p>Nothing</p>' ), 'Carries the No Results blocks.' );
check( str_contains( $html, 'data-heading="Results for"' ), 'Carries the translated heading.' );

check( array( 'dmn_dialog' => true ) === $search->add_dialog_setting( array() ), 'The dialog searches the index after the opt-in.' );

$GLOBALS['enabled'] = false;
check( array() === $search->add_dialog_setting( array() ), 'The dialog is left alone without the opt-in.' );

$opt_in = ( new ReflectionClass( DarkMatter_Next\Static_Interactivity::class ) )->newInstanceWithoutConstructor();
check( array() === $opt_in->add_body_class( array() ), 'No body class without the opt-in.' );

$GLOBALS['enabled'] = true;
check( array( 'dm-static-interactivity' ) === $opt_in->add_body_class( array() ), 'Body class after the opt-in.' );

echo "Static search tests passed.\n";
