/**
 * Number formatting and easing, shared by the editor preview and the front
 * end. Must match dosb_number_counter_format() in includes/number-counter.php.
 */

/**
 * Formats a number with the site's decimal point and thousands separator.
 *
 * @param {number} value               Number.
 * @param {Object} format
 * @param {number} format.decimals     Decimal places.
 * @param {string} format.decimalPoint Decimal point.
 * @param {string} format.thousandsSep Thousands separator, or '' for none.
 * @return {string} Text.
 */
export function formatNumber(
	value,
	{ decimals, decimalPoint, thousandsSep }
) {
	const [ whole, fraction ] = Math.abs( value )
		.toFixed( decimals )
		.split( '.' );
	// No minus sign on a number that rounds to zero.
	const negative = value < 0 && Number( `${ whole }.${ fraction ?? 0 }` ) > 0;
	const grouped = thousandsSep
		? whole.replace( /\B(?=(\d{3})+(?!\d))/g, thousandsSep )
		: whole;

	return (
		( negative ? '-' : '' ) +
		grouped +
		( fraction ? decimalPoint + fraction : '' )
	);
}

/**
 * Fast at first, slow at the end.
 *
 * @param {number} progress From 0 to 1.
 * @return {number} Eased progress.
 */
export const easeOut = ( progress ) => 1 - Math.pow( 1 - progress, 3 );
