<?php
/**
 * Day Hours: the hours of the day from the Hours Days block around it, such
 * as "9:00 am – 5:00 pm", or the closed text. Prints nothing outside one.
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

$dosb_closed = ! empty( $attributes['closedLabel'] ) ? $attributes['closedLabel'] : __( 'Closed', 'designorbital-starter-blocks' );

printf(
	'<div %1$s>%2$s</div>',
	get_block_wrapper_attributes(), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by core.
	esc_html( dosb_slots_text( $block->context['dosb/slots'] ?? array(), $dosb_closed ) )
);
