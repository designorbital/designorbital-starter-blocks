<?php
/**
 * Day Name: the day's name, or a range such as "Mon – Fri", from the Hours
 * Days block around it. Prints nothing outside one.
 *
 * @package DesignOrbitalStarterBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block content.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( empty( $block->context['dosb/days'] ) ) {
	return;
}

global $wp_locale;

$dosb_days  = $block->context['dosb/days'];
$dosb_short = isset( $block->context['dosb/dayFormat'] ) && 'short' === $block->context['dosb/dayFormat'];
$dosb_name  = static function ( $day ) use ( $wp_locale, $dosb_short ) {
	$name = $wp_locale->get_weekday( array_search( $day, dosb_get_day_keys(), true ) );

	return $dosb_short ? $wp_locale->get_weekday_abbrev( $name ) : $name;
};
$dosb_text  = count( $dosb_days ) > 1
	? $dosb_name( reset( $dosb_days ) ) . ' – ' . $dosb_name( end( $dosb_days ) )
	: $dosb_name( reset( $dosb_days ) );

printf(
	'<div %1$s>%2$s</div>',
	get_block_wrapper_attributes(), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by core.
	esc_html( $dosb_text )
);
