/**
 * Editor helpers shared by the blocks: formatted times, grouped days, the
 * editor's status context and a clock.
 */

/**
 * WordPress dependencies
 */
import { getSettings, gmdateI18n } from '@wordpress/date';
import { useEffect, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { getNow } from './status';

/**
 * Formats a "HH:MM" time with the site's time format, as the server does:
 * the spaces inside it do not break.
 *
 * @param {string} time Time, such as 17:30.
 * @return {string} Formatted time.
 */
export function formatTime( time ) {
	return gmdateI18n(
		getSettings().formats.time,
		`2000-01-01T${ time }:00Z`
	).replaceAll( ' ', '\u00a0' );
}

/**
 * Returns the hours of one day as text, as the server does.
 *
 * @param {Array}  slots       Time slots of the day.
 * @param {string} closedLabel Text for a closed day.
 * @return {string} Hours text.
 */
export function slotsText( slots, closedLabel ) {
	if ( ! slots?.length ) {
		return closedLabel;
	}

	return slots
		.map( ( slot ) =>
			slot.open === '00:00' && slot.close === '00:00'
				? __( 'Open 24 hours', 'designorbital-starter-blocks' )
				: `${ formatTime( slot.open ) }\u00a0– ${ formatTime( slot.close ) }`
		)
		.reduce( ( list, part ) =>
			sprintf(
				/* translators: two time ranges of one day. 1: first, such as 9:00 – 12:00. 2: second, such as 13:00 – 17:00. */
				__( '%1$s, %2$s', 'designorbital-starter-blocks' ),
				list,
				part
			)
		);
}

/**
 * Puts days next to each other with the same hours into one group.
 *
 * @param {Object}   hours Hours by day key.
 * @param {string[]} week  Day keys in week order.
 * @return {string[][]} Groups of day keys.
 */
export function groupDays( hours, week ) {
	const same = ( a, b ) =>
		JSON.stringify( hours?.[ a ] ?? [] ) ===
		JSON.stringify( hours?.[ b ] ?? [] );

	return week.reduce( ( groups, day ) => {
		const last = groups[ groups.length - 1 ];
		if ( last && same( last[ last.length - 1 ], day ) ) {
			last.push( day );
		} else {
			groups.push( [ day ] );
		}
		return groups;
	}, [] );
}

/**
 * Returns now in the site's time zone, updated every 30 seconds.
 *
 * @return {Object} Result of getNow().
 */
export function useNow() {
	const [ moment, setMoment ] = useState( () => Date.now() );

	useEffect( () => {
		const timer = setInterval( () => setMoment( Date.now() ), 30000 );
		return () => clearInterval( timer );
	}, [] );

	return getNow(
		window.dosbHours?.tzName,
		window.dosbHours?.offset,
		new Date( moment )
	);
}

/**
 * Returns the status context in the editor, matching the server's.
 *
 * @param {Object} hours      Hours by day key.
 * @param {Object} attributes Open Status attributes.
 * @return {Object} Context.
 */
export function editorStatusContext( hours, attributes ) {
	const times = {};

	Object.values( hours ?? {} ).forEach( ( slots ) =>
		( slots ?? [] ).forEach( ( slot ) => {
			times[ slot.open ] = formatTime( slot.open );
			times[ slot.close ] = formatTime( slot.close );
		} )
	);

	return {
		hours,
		times,
		showDetail: attributes.showDetail !== false,
		labels: {
			open:
				attributes.openLabel ||
				__( 'Open now', 'designorbital-starter-blocks' ),
			closed:
				attributes.closedLabel ||
				__( 'Closed', 'designorbital-starter-blocks' ),
		},
		templates: {
			/* translators: %s: closing time, such as 5:00 pm. */
			closes: __( 'closes at %s', 'designorbital-starter-blocks' ),
			/* translators: %s: opening time, such as 9:00 am. */
			opensToday: __( 'opens at %s', 'designorbital-starter-blocks' ),
			/* translators: %s: opening time, such as 9:00 am. */
			opensTomorrow: __(
				'opens tomorrow at %s',
				'designorbital-starter-blocks'
			),
			/* translators: 1: day name, such as Monday. 2: opening time, such as 9:00 am. */
			opensOn: __( 'opens %1$s at %2$s', 'designorbital-starter-blocks' ),
		},
		weekdays: getSettings().l10n.weekdays,
	};
}
