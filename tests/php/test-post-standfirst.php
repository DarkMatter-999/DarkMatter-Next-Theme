<?php
/**
 * CLI test for the post header's standfirst.
 *
 * Run: php tests/php/test-post-standfirst.php
 *
 * @package DarkMatter_Next
 */

// phpcs:ignoreFile -- This standalone CLI test deliberately stubs WordPress.

function add_filter( ...$args ) {}
function has_excerpt() {
	return $GLOBALS['written'];
}

require_once __DIR__ . '/../../include/traits/trait-singleton.php';
require_once __DIR__ . '/../../include/classes/class-post-standfirst.php';

use DarkMatter_Next\Post_Standfirst;

function check( $condition, $message ) {
	if ( ! $condition ) {
		throw new RuntimeException( $message );
	}
}

$filter     = ( new ReflectionClass( Post_Standfirst::class ) )->newInstanceWithoutConstructor();
$standfirst = array( 'attrs' => array( 'className' => 'dm-post__excerpt' ) );
$listing    = array( 'attrs' => array( 'className' => 'dm-arow__excerpt' ) );

$GLOBALS['written'] = false;
check( '' === $filter->only_written_excerpt( '<p>Auto</p>', $standfirst ), 'No automatic standfirst.' );
check( '<p>Auto</p>' === $filter->only_written_excerpt( '<p>Auto</p>', $listing ), 'Lists keep it.' );

$GLOBALS['written'] = true;
check( '<p>Mine</p>' === $filter->only_written_excerpt( '<p>Mine</p>', $standfirst ), 'A written excerpt shows.' );

echo "Post standfirst tests passed.\n";
