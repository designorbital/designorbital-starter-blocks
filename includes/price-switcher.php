<?php
/**
 * PHP of the Price Switcher, Price Options and Switch Price blocks.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'DOSB_PRICE_SWITCHER_STORE', 'designorbital-starter-blocks/price-switcher' );

/**
 * Cleans the options of a Price Switcher.
 *
 * @param mixed $options Saved options.
 * @return array[] Options with a `label` and a `note`.
 */
function dosb_get_price_options( $options ) {
	$clean = array();

	foreach ( is_array( $options ) ? $options : array() as $option ) {
		$clean[] = array(
			'label' => isset( $option['label'] ) && is_string( $option['label'] ) ? $option['label'] : '',
			'note'  => isset( $option['note'] ) && is_string( $option['note'] ) ? $option['note'] : '',
		);
	}

	return $clean;
}

/**
 * Returns a saved option number that exists.
 *
 * @param mixed $selected Saved number of the option shown first.
 * @param int   $count    Number of options.
 * @return int Option number.
 */
function dosb_get_selected_price_option( $selected, $count ) {
	$selected = is_numeric( $selected ) ? (int) $selected : 0;

	return $selected >= 0 && $selected < $count ? $selected : 0;
}

/**
 * Cleans the prices of a Switch Price: plain text, one for each option.
 *
 * @param mixed $prices Saved prices.
 * @return string[] Prices.
 */
function dosb_get_switch_prices( $prices ) {
	return array_map(
		static function ( $price ) {
			return is_scalar( $price ) ? html_entity_decode( wp_strip_all_tags( (string) $price ), ENT_QUOTES, 'UTF-8' ) : '';
		},
		is_array( $prices ) ? array_values( $prices ) : array()
	);
}

/**
 * Gives the server the same derived values as src/price-switcher/view.js, so
 * the page arrives complete.
 */
function dosb_register_price_switcher_state() {
	wp_interactivity_state(
		DOSB_PRICE_SWITCHER_STORE,
		array(
			'isPressed' => static function () {
				$context = wp_interactivity_get_context( DOSB_PRICE_SWITCHER_STORE );

				return isset( $context['index'], $context['selected'] ) && $context['index'] === $context['selected'];
			},
			'price'     => static function () {
				$context  = wp_interactivity_get_context( DOSB_PRICE_SWITCHER_STORE );
				$prices   = isset( $context['prices'] ) ? $context['prices'] : array();
				$selected = isset( $context['selected'] ) ? $context['selected'] : 0;

				if ( isset( $prices[ $selected ] ) && '' !== $prices[ $selected ] ) {
					return $prices[ $selected ];
				}

				return isset( $prices[0] ) ? $prices[0] : '';
			},
		)
	);
}
