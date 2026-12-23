/**
 * Splits the time left into the units on show. Shared by the editor preview
 * and the front end; must match dosb_countdown_values() in
 * includes/countdown.php.
 */

export const UNITS = [ 'days', 'hours', 'minutes', 'seconds' ];

const UNIT_MS = {
	days: 86400000,
	hours: 3600000,
	minutes: 60000,
	seconds: 1000,
};

/**
 * Returns the value of every unit on show. A hidden unit's time moves into
 * the next larger unit on show: with Days hidden, 2 days and 1 hour is 49
 * hours.
 *
 * @param {number}   remaining Milliseconds left; below zero counts as zero.
 * @param {string[]} units     Units on show, largest first.
 * @return {Object<string, number>} Values, keyed by unit.
 */
export function getValues( remaining, units ) {
	let left = Math.max( 0, remaining );
	const values = {};

	units.forEach( ( unit ) => {
		values[ unit ] = Math.floor( left / UNIT_MS[ unit ] );
		left -= values[ unit ] * UNIT_MS[ unit ];
	} );

	return values;
}

/**
 * Formats a value for display.
 *
 * @param {number}  value     Value.
 * @param {boolean} twoDigits Whether to pad to two digits.
 * @return {string} Text.
 */
export const formatValue = ( value, twoDigits ) =>
	twoDigits ? String( value ).padStart( 2, '0' ) : String( value );
