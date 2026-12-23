<?php
/**
 * Ready designs for the Opening Hours block, shown by its Choose button and
 * Change design toolbar button, and in the inserter's Patterns tab.
 *
 * Made only of core blocks and the plugin's day blocks, without colours or
 * fonts, so they follow the theme.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns the markup of one day in a row: name left, hours right. The small
 * gap keeps the hours on one line in a narrow column.
 *
 * @return string Block markup.
 */
function dosb_pattern_day_row() {
	return '<!-- wp:group {"style":{"spacing":{"blockGap":"0.75em"}},"layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group"><!-- wp:designorbital-starter-blocks/day-name /-->

<!-- wp:designorbital-starter-blocks/day-hours /--></div>
<!-- /wp:group -->';
}

/**
 * Returns the markup of the card's title: the core clock icon and a heading.
 *
 * @param string $title Escaped title.
 * @return string Block markup.
 */
function dosb_pattern_title( $title ) {
	return '<!-- wp:group {"style":{"spacing":{"blockGap":"0.6em","margin":{"bottom":"0.75em"}}},"layout":{"type":"flex","flexWrap":"nowrap","verticalAlignment":"center"}} -->
<div class="wp-block-group" style="margin-bottom:0.75em"><!-- wp:icon {"icon":"core/scheduled","style":{"dimensions":{"width":"28px"}}} /-->

<!-- wp:heading {"level":3,"style":{"spacing":{"margin":{"top":"0","bottom":"0"}}}} -->
<h3 class="wp-block-heading" style="margin-top:0;margin-bottom:0">' . $title . '</h3>
<!-- /wp:heading --></div>
<!-- /wp:group -->';
}

/**
 * Returns the plugin's patterns.
 *
 * Made of core blocks, the plugin's blocks and their styles, without fixed
 * colours, so they follow the theme.
 *
 * @return array[] Patterns keyed by name.
 */
function dosb_get_hours_patterns() {
	$title = esc_html__( 'Opening Hours', 'designorbital-starter-blocks' );

	return array(
		'clean-list'  => array(
			'title'   => __( 'Opening hours: clean list', 'designorbital-starter-blocks' ),
			'content' => '<!-- wp:designorbital-starter-blocks/opening-hours {"dayFormat":"short","className":"is-style-card"} -->
<!-- wp:heading {"level":3,"style":{"spacing":{"margin":{"top":"0","bottom":"0.5em"}}}} -->
<h3 class="wp-block-heading" style="margin-top:0;margin-bottom:0.5em">' . $title . '</h3>
<!-- /wp:heading -->

<!-- wp:designorbital-starter-blocks/open-status {"className":"is-style-pill"} /-->

<!-- wp:designorbital-starter-blocks/hours-days {"className":"is-style-clean","style":{"spacing":{"blockGap":"0"}}} -->
' . dosb_pattern_day_row() . '
<!-- /wp:designorbital-starter-blocks/hours-days -->
<!-- /wp:designorbital-starter-blocks/opening-hours -->',
		),
		'compact'     => array(
			'title'   => __( 'Opening hours: compact, days grouped', 'designorbital-starter-blocks' ),
			'content' => '<!-- wp:designorbital-starter-blocks/opening-hours {"dayFormat":"short","groupDays":true,"className":"is-style-card"} -->
' . dosb_pattern_title( $title ) . '

<!-- wp:designorbital-starter-blocks/hours-days {"className":"is-style-clean","style":{"spacing":{"blockGap":"0"}}} -->
<!-- wp:group {"style":{"spacing":{"blockGap":"0.4em"}},"layout":{"type":"flex","orientation":"vertical","justifyContent":"center"}} -->
<div class="wp-block-group"><!-- wp:designorbital-starter-blocks/day-name /-->

<!-- wp:designorbital-starter-blocks/day-hours {"className":"is-style-chip"} /--></div>
<!-- /wp:group -->
<!-- /wp:designorbital-starter-blocks/hours-days -->
<!-- /wp:designorbital-starter-blocks/opening-hours -->',
		),
		'timeline'    => array(
			'title'   => __( 'Opening hours: timeline', 'designorbital-starter-blocks' ),
			'content' => '<!-- wp:designorbital-starter-blocks/opening-hours {"dayFormat":"short","className":"is-style-card"} -->
' . dosb_pattern_title( $title ) . '

<!-- wp:designorbital-starter-blocks/open-status {"className":"is-style-pill"} /-->

<!-- wp:designorbital-starter-blocks/hours-days {"className":"is-style-timeline","style":{"spacing":{"blockGap":"0"}}} -->
' . dosb_pattern_day_row() . '
<!-- /wp:designorbital-starter-blocks/hours-days -->
<!-- /wp:designorbital-starter-blocks/opening-hours -->',
		),
		'open-banner' => array(
			'title'   => __( 'Opening hours: open now banner', 'designorbital-starter-blocks' ),
			'content' => '<!-- wp:designorbital-starter-blocks/opening-hours {"dayFormat":"short","className":"is-style-card"} -->
<!-- wp:designorbital-starter-blocks/open-status {"className":"is-style-banner"} /-->

<!-- wp:designorbital-starter-blocks/hours-days {"className":"is-style-clean","style":{"spacing":{"blockGap":"0"}}} -->
' . dosb_pattern_day_row() . '
<!-- /wp:designorbital-starter-blocks/hours-days -->
<!-- /wp:designorbital-starter-blocks/opening-hours -->',
		),
	);
}

/**
 * Registers the pattern category and the patterns.
 */
function dosb_register_hours_patterns() {
	if ( ! dosb_hours_in_use() ) {
		return;
	}

	register_block_pattern_category(
		'dosb-opening-hours',
		array( 'label' => __( 'Opening Hours', 'designorbital-starter-blocks' ) )
	);

	/**
	 * Filters the Opening Hours patterns.
	 *
	 * Other code can add designs.
	 *
	 * @param array[] $patterns Patterns keyed by name: `title` and `content`.
	 */
	$patterns = apply_filters( 'dosb_hours_patterns', dosb_get_hours_patterns() );

	foreach ( $patterns as $name => $pattern ) {
		register_block_pattern(
			'designorbital-starter-blocks/hours-' . $name,
			array(
				'title'      => $pattern['title'],
				'content'    => $pattern['content'],
				'categories' => array( 'dosb-opening-hours' ),
				'blockTypes' => array( 'designorbital-starter-blocks/opening-hours' ),
			)
		);
	}
}
add_action( 'init', 'dosb_register_hours_patterns' );
