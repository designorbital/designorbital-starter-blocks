<?php
/**
 * Price Switcher: prints the wrapper, with the option on show as context.
 *
 * @package DesignOrbitalStarterBlocks
 *
 * @var array  $attributes Block attributes.
 * @var string $content    Rendered inner blocks.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$dosb_options  = dosb_get_price_options( isset( $attributes['options'] ) ? $attributes['options'] : array() );
$dosb_messages = array();

if ( ! $dosb_options ) {
	return;
}

foreach ( $dosb_options as $dosb_option ) {
	/* translators: %s: the option a visitor picked, such as "Medium". */
	$dosb_messages[] = sprintf( __( 'Showing prices for %s.', 'designorbital-starter-blocks' ), $dosb_option['label'] );
}

dosb_register_price_switcher_state();

$dosb_wrapper = array(
	'data-wp-interactive' => DOSB_PRICE_SWITCHER_STORE,
	'data-wp-context'     => (string) wp_json_encode(
		array(
			'selected'     => dosb_get_selected_price_option( isset( $attributes['selected'] ) ? $attributes['selected'] : 0, count( $dosb_options ) ),
			'announcement' => '',
			'messages'     => $dosb_messages,
		)
	),
);

printf(
	'<div %1$s>%2$s</div>',
	get_block_wrapper_attributes( $dosb_wrapper ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by get_block_wrapper_attributes().
	$content // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks.
);
