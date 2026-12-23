<?php
/**
 * Price Options: one button for each option of the Price Switcher, and a
 * hidden line that tells screen readers which prices are on show.
 *
 * @package DesignOrbitalStarterBlocks
 *
 * @var array    $attributes Block attributes.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$dosb_options  = dosb_get_price_options( isset( $block->context['dosb/priceOptions'] ) ? $block->context['dosb/priceOptions'] : array() );
$dosb_selected = dosb_get_selected_price_option( isset( $block->context['dosb/priceSelected'] ) ? $block->context['dosb/priceSelected'] : 0, count( $dosb_options ) );
$dosb_label    = empty( $block->context['dosb/priceLabel'] ) ? __( 'Options', 'designorbital-starter-blocks' ) : $block->context['dosb/priceLabel'];
$dosb_style    = '';

if ( ! $dosb_options ) {
	return;
}

foreach ( array(
	'activeBackground' => '--dosb-price-active-background',
	'activeColor'      => '--dosb-price-active-color',
) as $dosb_name => $dosb_property ) {
	$dosb_color = dosb_get_css_color( isset( $attributes[ $dosb_name ] ) ? $attributes[ $dosb_name ] : '' );

	if ( '' !== $dosb_color ) {
		$dosb_style .= $dosb_property . ':' . $dosb_color . ';';
	}
}

$dosb_wrapper = array(
	'role'       => 'group',
	'aria-label' => $dosb_label,
);

if ( '' !== $dosb_style ) {
	$dosb_wrapper['style'] = $dosb_style;
}
?>
<div <?php echo get_block_wrapper_attributes( $dosb_wrapper ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by get_block_wrapper_attributes(). ?>>
	<?php foreach ( $dosb_options as $dosb_index => $dosb_option ) : ?>
		<button
			type="button"
			class="dosb-price-option"
			<?php echo wp_interactivity_data_wp_context( array( 'index' => $dosb_index ), DOSB_PRICE_SWITCHER_STORE ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by WordPress. ?>
			aria-pressed="<?php echo $dosb_index === $dosb_selected ? 'true' : 'false'; ?>"
			data-wp-bind--aria-pressed="state.isPressed"
			data-wp-on--click="actions.select"
		>
			<span class="dosb-price-option__label"><?php echo esc_html( $dosb_option['label'] ); ?></span>
			<?php if ( '' !== $dosb_option['note'] ) : ?>
				<span class="dosb-price-option__note"><?php echo esc_html( $dosb_option['note'] ); ?></span>
			<?php endif; ?>
		</button>
	<?php endforeach; ?>
	<span class="dosb-price-options__status" aria-live="polite" data-wp-text="context.announcement"></span>
</div>
