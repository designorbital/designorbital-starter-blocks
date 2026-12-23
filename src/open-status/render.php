<?php
/**
 * Open Status: whether the business is open now, and when that changes. The
 * server renders it for the first view; the browser keeps it right.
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

// Inside an Opening Hours block, that block decides the hours.
$dosb_hours = isset( $block->context['dosb/hoursSource'] )
	? dosb_get_context_hours( $block->context )
	: dosb_get_block_hours( $attributes['hoursSource'] ?? 'site', $attributes['ownHours'] ?? null );

$dosb_context = dosb_get_status_context( $attributes, $dosb_hours );
$dosb_now     = dosb_get_now();
$dosb_status  = dosb_get_status( dosb_get_slots_for( $dosb_context['hours'], $dosb_now ), $dosb_now['minutes'] );
$dosb_text    = dosb_describe_status( $dosb_status, $dosb_context, $dosb_now );

$dosb_context['isOpen'] = $dosb_status['is_open'];
$dosb_context['label']  = $dosb_text['label'];
$dosb_context['detail'] = $dosb_text['detail'];
$dosb_context['state']  = $dosb_text['state'];

$dosb_wrapper = array(
	'class'      => $dosb_status['is_open'] ? 'is-open' : 'is-closed',
	'data-state' => $dosb_text['state'],
);
$dosb_style   = dosb_get_status_style( $attributes );

if ( '' !== $dosb_style ) {
	$dosb_wrapper['style'] = $dosb_style;
}

printf(
	'<p %1$s data-wp-interactive="%2$s" %3$s data-wp-init="callbacks.startClock" data-wp-watch="callbacks.syncStatus" data-wp-class--is-open="context.isOpen" data-wp-class--is-closed="!context.isOpen" data-wp-bind--data-state="context.state"><span class="dosb-hours-open-status__text"><span class="dosb-hours-open-status__label">%4$s<span data-wp-text="context.label">%5$s</span></span><span class="dosb-hours-open-status__detail" data-wp-text="context.detail">%6$s</span></span></p>',
	get_block_wrapper_attributes( $dosb_wrapper ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by core.
	esc_attr( DOSB_STORE ),
	wp_interactivity_data_wp_context( $dosb_context ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by core.
	dosb_get_status_marker( $attributes ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- fixed markup.
	esc_html( $dosb_text['label'] ),
	esc_html( $dosb_text['detail'] )
);
