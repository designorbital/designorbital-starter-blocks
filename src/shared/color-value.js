/**
 * Colors saved by a block or extension: a theme color as
 * `var:preset|color|slug`, so it follows the theme's color styles, and any
 * other color as it was picked.
 */

const PRESET = /^var:preset\|color\|([a-z0-9-]+)$/;

/**
 * The value to save for a color picked in a ColorPalette.
 *
 * @param {string|undefined} color   Picked color.
 * @param {Object[]}         palette Theme palette: `slug` and `color`.
 * @return {string|undefined} Value to save.
 */
export function toSavedColor( color, palette = [] ) {
	if ( ! color ) {
		return undefined;
	}

	const preset = palette.find(
		( item ) => item.color?.toLowerCase() === color.toLowerCase()
	);

	return preset ? `var:preset|color|${ preset.slug }` : color;
}

/**
 * The color to mark in a ColorPalette.
 *
 * @param {string|undefined} value   Saved value.
 * @param {Object[]}         palette Theme palette: `slug` and `color`.
 * @return {string|undefined} Color.
 */
export function toPickedColor( value, palette = [] ) {
	const slug = value?.match( PRESET )?.[ 1 ];

	return slug ? palette.find( ( item ) => item.slug === slug )?.color : value;
}

/**
 * The saved color as CSS.
 *
 * @param {string|undefined} value Saved value.
 * @return {string|undefined} CSS color.
 */
export function toCssColor( value ) {
	const slug = value?.match( PRESET )?.[ 1 ];

	return slug ? `var(--wp--preset--color--${ slug })` : value || undefined;
}
