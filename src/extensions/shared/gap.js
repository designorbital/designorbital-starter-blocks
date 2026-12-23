/**
 * A block's horizontal gap as CSS. Mirrors dosb_gap_to_css() and
 * dosb_get_block_gap() in includes/breakpoints.php.
 */

/**
 * Returns a Block spacing value as CSS, horizontal side first.
 *
 * @param {string|Object|undefined} gap      Saved Block spacing.
 * @param {string}                  fallback CSS to use when there is no valid value.
 * @return {string} CSS value.
 */
export function toCssGap( gap, fallback ) {
	if ( gap && typeof gap === 'object' ) {
		gap = gap.left ?? gap.top;
	}

	if ( typeof gap !== 'string' || ! gap ) {
		return fallback;
	}

	const preset = gap.match( /^var:preset\|spacing\|([a-z0-9-]+)$/ );

	if ( preset ) {
		return `var(--wp--preset--spacing--${ preset[ 1 ] })`;
	}

	return /^[a-z0-9.%() ,+*/-]+$/i.test( gap ) ? gap : fallback;
}

/**
 * Returns a block's horizontal gap as CSS, from its own Block spacing.
 *
 * @param {Object|undefined} attributes Block attributes.
 * @param {string}           fallback   CSS to use when the block has no gap of its own.
 * @return {string} CSS value.
 */
export const getBlockGap = ( attributes, fallback ) =>
	toCssGap( attributes?.style?.spacing?.blockGap, fallback );
