<?php
/**
 * Leader: a style of core's Separator for a Row, a dotted line that fills the
 * space between two texts, such as a service and its price.
 *
 * Only a block style: without it the Separator is untouched, and WordPress
 * loads the CSS together with the block's own.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// The class is repeated to win over core's and the theme's Separator width. It
// grows from zero: a Stack measures its rows before it stretches them, and a
// larger start would make the text beside the line wrap there. The Separator's
// colour is also its background, which must not fill the gaps between the dots.
register_block_style(
	'core/separator',
	array(
		'name'         => 'dosb-leader',
		'label'        => __( 'Leader', 'designorbital-starter-blocks' ),
		'inline_style' => '.wp-block-separator.is-style-dosb-leader.is-style-dosb-leader.is-style-dosb-leader{align-self:flex-end;background:none;background-clip:padding-box;border:0;border-bottom:2px dotted currentColor;flex:1 1 0;height:0;margin-bottom:.4em;margin-top:0;max-width:none;min-width:1.5em;width:auto}',
	)
);
