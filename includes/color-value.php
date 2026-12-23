<?php
/**
 * Colors saved by a block or extension (src/shared/color-value.js).
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns a saved color as CSS.
 *
 * @param mixed $value `var:preset|color|slug` or a hex color.
 * @return string CSS color, or an empty string when the value is neither.
 */
function dosb_get_css_color( $value ) {
	if ( ! is_string( $value ) ) {
		return '';
	}

	if ( preg_match( '/^var:preset\|color\|([a-z0-9-]+)$/', $value, $matches ) ) {
		return 'var(--wp--preset--color--' . $matches[1] . ')';
	}

	return preg_match( '/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i', $value ) ? $value : '';
}
