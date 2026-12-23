/**
 * Day keys and names. Keys are stored, names come from WordPress's own
 * translated day names, and the order follows Settings → General → Week
 * Starts On.
 */

/**
 * WordPress dependencies
 */
import { getSettings } from '@wordpress/date';

/**
 * Day keys, Sunday first like JavaScript's and PHP's day numbers.
 */
export const DAY_KEYS = [ 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat' ];

/**
 * Returns the days in the site's week order, with their names.
 *
 * @return {{key: string, name: string, short: string}[]} Days.
 */
export function getWeek() {
	const { l10n } = getSettings();
	const start = Number( l10n.startOfWeek ) || 0;
	const days = DAY_KEYS.map( ( key, index ) => ( {
		key,
		name: l10n.weekdays[ index ],
		short: l10n.weekdaysShort[ index ],
	} ) );

	return [ ...days.slice( start ), ...days.slice( 0, start ) ];
}
