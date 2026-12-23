<?php
/**
 * Product Colors: the colors the product comes in, as dots. Prints nothing
 * for a product without colors, or outside a product.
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

$dosb_groups = dosb_get_product_colors( isset( $block->context['postId'] ) ? (int) $block->context['postId'] : 0, $attributes['attribute'] );

if ( ! $dosb_groups ) {
	return;
}

$dosb_colors = $dosb_groups[0]['colors'];
$dosb_names  = implode( wp_get_list_item_separator(), wp_list_pluck( $dosb_colors, 'name' ) );
$dosb_dots   = '';

// Each dot can open the product with its color already chosen, through
// WooCommerce's own `attribute_<taxonomy>` address. Only for a color the shopper
// picks when buying: other colors have nothing to choose.
$dosb_link = ! empty( $attributes['linkColors'] ) && $dosb_groups[0]['variation'] ? get_permalink( (int) $block->context['postId'] ) : '';

foreach ( $dosb_colors as $dosb_color ) {
	$dosb_style = esc_attr(
		$dosb_color['image']
			? sprintf( "background-image:url('%s')", str_replace( "'", '%27', esc_url_raw( $dosb_color['image'] ) ) )
			: 'background-color:' . $dosb_color['color']
	);

	if ( $dosb_link ) {
		$dosb_dots .= sprintf(
			'<a class="dosb-product-colors__dot" href="%1$s" style="%2$s" title="%3$s" aria-label="%3$s"></a>',
			esc_url( add_query_arg( 'attribute_' . $dosb_groups[0]['attribute'], rawurlencode( $dosb_color['slug'] ), $dosb_link ) ),
			$dosb_style,
			esc_attr( $dosb_color['name'] )
		);
	} else {
		$dosb_dots .= sprintf( '<span class="dosb-product-colors__dot" style="%s"></span>', $dosb_style );
	}
}

printf(
	'<div %1$s><span class="dosb-product-colors__list" %2$s aria-label="%3$s">%4$s</span></div>',
	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by core.
	get_block_wrapper_attributes(
		array(
			'class' => $dosb_link ? 'has-links' : '',
			'style' => sprintf(
				'--dosb-product-colors-size:%1$spx;--dosb-product-colors-gap:%2$spx',
				max( 1, (float) $attributes['dotSize'] ),
				max( 0, (float) $attributes['dotGap'] )
			),
		)
	),
	// Links are announced one by one, so the list is a group; plain dots are one picture.
	$dosb_link ? 'role="group"' : 'role="img"',
	esc_attr(
		$dosb_link
			? __( 'Colors', 'designorbital-starter-blocks' )
			: sprintf(
				/* translators: %s: List of color names. */
				__( 'Colors: %s', 'designorbital-starter-blocks' ),
				$dosb_names
			)
	),
	$dosb_dots // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
);
