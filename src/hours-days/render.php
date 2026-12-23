<?php
/**
 * Hours Days: prints its inner blocks once for every day, or for every group
 * of days with the same hours, like core's Post Template.
 *
 * @package DesignOrbitalStarterBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks (not used: they are rendered per day).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$dosb_now   = dosb_get_now();
$dosb_today = dosb_get_day_keys()[ $dosb_now['day'] ];
$dosb_order = dosb_get_week();
$dosb_weeks = dosb_get_list_weeks( dosb_get_context_hours( $block->context ), $dosb_now );
$dosb_items = '';

// Today's highlight: classes, and its colours as custom properties.
$dosb_classes = array( 'dosb-hours-days' );
$dosb_style   = '';

if ( ! isset( $attributes['highlightToday'] ) || $attributes['highlightToday'] ) {
	$dosb_classes[] = 'has-today-highlight';

	if ( ! isset( $attributes['todayBold'] ) || $attributes['todayBold'] ) {
		$dosb_classes[] = 'has-today-bold';
	}

	foreach ( array(
		'--dosb-hours-today-color'      => 'TodayTextColor',
		'--dosb-hours-today-background' => 'TodayBackgroundColor',
	) as $dosb_property => $dosb_name ) {
		$dosb_value = dosb_color_value(
			$attributes[ lcfirst( $dosb_name ) ] ?? '',
			$attributes[ 'custom' . $dosb_name ] ?? ''
		);

		if ( $dosb_value ) {
			$dosb_style    .= $dosb_property . ':' . $dosb_value . ';';
			$dosb_classes[] = '--dosb-hours-today-color' === $dosb_property ? 'has-today-color' : 'has-today-background';
		}
	}
}

foreach ( $dosb_weeks as $dosb_week ) {
	$dosb_hours  = $dosb_week['hours'];
	$dosb_groups = empty( $block->context['dosb/groupDays'] )
		? array_chunk( $dosb_order, 1 )
		: dosb_group_days( $dosb_hours, $dosb_order );

	foreach ( $dosb_groups as $dosb_days ) {
		$dosb_template              = $block->parsed_block;
		$dosb_template['blockName'] = 'core/null';

		// Early, so other `render_block_context` filters see the days.
		$dosb_filter = static function ( $context ) use ( $dosb_days, $dosb_hours ) {
			$context['dosb/days']  = $dosb_days;
			$context['dosb/slots'] = $dosb_hours[ $dosb_days[0] ] ?? array();

			return $context;
		};

		add_filter( 'render_block_context', $dosb_filter, 1 );
		// Not dynamic: render the inner blocks, not this block again.
		$dosb_day_content = ( new WP_Block( $dosb_template, $block->context ) )->render( array( 'dynamic' => false ) );
		remove_filter( 'render_block_context', $dosb_filter, 1 );

		$dosb_is_today = in_array( $dosb_today, $dosb_days, true );
		$dosb_row      = array(
			'days'    => $dosb_days,
			'isToday' => $dosb_is_today,
		);
		$dosb_hidden   = '';

		// More than one week: the browser shows the rows of the right one.
		if ( count( $dosb_weeks ) > 1 ) {
			$dosb_row['isShown'] = $dosb_week['is_shown'];
			$dosb_hidden         = ( $dosb_week['is_shown'] ? '' : 'hidden ' ) . 'data-wp-bind--hidden="!context.isShown"';
		}

		$dosb_items .= sprintf(
			'<li class="%1$s" %2$s data-wp-watch="callbacks.syncToday" data-wp-class--is-today="context.isToday" %3$s>%4$s</li>',
			esc_attr( 'dosb-hours-days__day' . ( $dosb_is_today ? ' is-today' : '' ) ),
			wp_interactivity_data_wp_context( array_merge( $dosb_week['context'], $dosb_row ) ),
			$dosb_hidden,
			$dosb_day_content
		);
	}
}

$dosb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => implode( ' ', $dosb_classes ),
		'style' => $dosb_style,
	)
);

printf(
	'<ul %1$s data-wp-interactive="%2$s" %3$s data-wp-init="callbacks.startClock">%4$s</ul>',
	$dosb_wrapper, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by core.
	esc_attr( DOSB_STORE ),
	wp_interactivity_data_wp_context( dosb_get_time_zone_data() ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by core.
	$dosb_items // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- rendered blocks.
);
