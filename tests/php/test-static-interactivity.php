<?php
/**
 * CLI test for the Static Interactivity opt-in.
 *
 * Run: php tests/php/test-static-interactivity.php
 *
 * @package DarkMatter_Next
 */

// phpcs:ignoreFile -- This standalone CLI test deliberately stubs WordPress.

$GLOBALS['options'] = array();

function add_action( ...$args ) {}
function register_setting( $group, $name, $args ) {
	$GLOBALS['registered'] = $args;
}
function absint( $value ) {
	return abs( (int) $value );
}
function get_option( $name, $fallback = false ) {
	return $GLOBALS['options'][ $name ] ?? $fallback;
}

require_once __DIR__ . '/../../include/traits/trait-singleton.php';
require_once __DIR__ . '/../../include/classes/class-static-interactivity.php';

use DarkMatter_Next\Static_Interactivity;

function check( $condition, $message ) {
	if ( ! $condition ) {
		throw new RuntimeException( $message );
	}
}

$option = Static_Interactivity::OPTION;

$GLOBALS['options'][ $option ] = true;
check( ! Static_Interactivity::is_available(), 'Unavailable without the plugin.' );
check( ! Static_Interactivity::is_enabled(), 'A saved opt-in does nothing without the plugin.' );

// Stand in for the activated plugin.
eval( 'namespace DM_Static_Interactivity; class Plugin {}' );

$GLOBALS['options'] = array();
check( Static_Interactivity::is_available(), 'Available with the plugin.' );
check( ! Static_Interactivity::is_enabled(), 'Off by default.' );

$GLOBALS['options'][ $option ] = true;
check( Static_Interactivity::is_enabled(), 'On after opting in.' );

// An empty string is not a boolean to the REST API, so "off" must not be stored as one.
( new ReflectionClass( Static_Interactivity::class ) )->newInstanceWithoutConstructor()->register_option();
$sanitize = $GLOBALS['registered']['sanitize_callback'] ?? static fn( $value ) => $value;
check( '0' === (string) $sanitize( false ), 'Off is stored as 0.' );
check( '1' === (string) $sanitize( true ), 'On is stored as 1.' );

echo "Static Interactivity tests passed.\n";
