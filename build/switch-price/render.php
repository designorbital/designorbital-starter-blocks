<?php
/**
 * Switch Price: prints the price of the option shown first; the Price
 * Switcher's script changes it.
 *
 * @package DesignOrbitalStarterBlocks
 *
 * @var array    $attributes Block attributes.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$dosb_prices = dosb_get_switch_prices( isset( $attributes['prices'] ) ? $attributes['prices'] : array() );
$dosb_prefix = isset( $attributes['prefix'] ) ? trim( (string) $attributes['prefix'] ) : '';
$dosb_suffix = isset( $attributes['suffix'] ) ? trim( (string) $attributes['suffix'] ) : '';

if ( '' === implode( '', $dosb_prices ) || empty( $block->context['dosb/priceOptions'] ) ) {
	return;
}

printf(
	'<p %1$s %2$s>%3$s<span class="dosb-switch-price__value" data-wp-text="state.price"></span>%4$s</p>',
	get_block_wrapper_attributes(), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by get_block_wrapper_attributes().
	wp_interactivity_data_wp_context( array( 'prices' => $dosb_prices ), DOSB_PRICE_SWITCHER_STORE ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by WordPress.
	'' === $dosb_prefix ? '' : '<span class="dosb-switch-price__affix">' . esc_html( $dosb_prefix ) . '</span> ',
	'' === $dosb_suffix ? '' : ' <span class="dosb-switch-price__affix">' . esc_html( $dosb_suffix ) . '</span>'
);
