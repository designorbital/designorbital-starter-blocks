/**
 * Whether the business is open now, worked out in the browser. The same rules
 * run in PHP (includes/opening-hours/status.php), which renders the first view; keep both in
 * step. No WordPress packages here: this runs on the front end too.
 */

/**
 * Internal dependencies
 */
import * as addon from '@dosb/addons/opening-hours/status';

/**
 * Day keys, Sunday first like JavaScript's and PHP's day numbers.
 */
export const DAY_KEYS = [ 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat' ];

const WEEKDAYS = [ 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat' ];

/**
 * Turns a "HH:MM" time into minutes after midnight.
 *
 * @param {string} time Time.
 * @return {number} Minutes.
 */
export const toMinutes = ( time ) => {
	const [ hour, minute ] = String( time ).split( ':' ).map( Number );
	return hour * 60 + minute;
};

const isAllDay = ( slot ) => slot.open === '00:00' && slot.close === '00:00';

/**
 * Returns the current day and time in the business's time zone.
 *
 * @param {string} timezone Time zone name, such as Europe/London, or empty.
 * @param {number} offset   Hours from UTC, used when there is no name.
 * @param {Date}   date     Moment to read; now by default.
 * @return {{day: number, minutes: number, year: number, month: number, date: number}} Now.
 */
export function getNow( timezone, offset, date = new Date() ) {
	if ( timezone ) {
		try {
			const parts = Object.fromEntries(
				new Intl.DateTimeFormat( 'en-US', {
					timeZone: timezone,
					weekday: 'short',
					year: 'numeric',
					month: 'numeric',
					day: 'numeric',
					hour: 'numeric',
					minute: 'numeric',
					hourCycle: 'h23',
				} )
					.formatToParts( date )
					.map( ( part ) => [ part.type, part.value ] )
			);

			return {
				day: WEEKDAYS.indexOf( parts.weekday ),
				minutes:
					( Number( parts.hour ) % 24 ) * 60 + Number( parts.minute ),
				year: Number( parts.year ),
				month: Number( parts.month ),
				date: Number( parts.day ),
			};
		} catch {
			// An unknown time zone name: use the offset below.
		}
	}

	const local = new Date(
		date.getTime() + ( Number( offset ) || 0 ) * 3600000
	);

	return {
		day: local.getUTCDay(),
		minutes: local.getUTCHours() * 60 + local.getUTCMinutes(),
		year: local.getUTCFullYear(),
		month: local.getUTCMonth() + 1,
		date: local.getUTCDate(),
	};
}

/**
 * Returns a function that gives the slots of the day a number of days away
 * from today (-1 is yesterday).
 *
 * @param {Object} hours Hours by day key.
 * @param {number} day   Today's day number (0 = Sunday).
 * @return {(offset: number) => Array} Slots by day offset.
 */
export function weeklySlots( hours, day ) {
	return ( offset ) => {
		const slots =
			hours?.[ DAY_KEYS[ ( ( ( day + offset ) % 7 ) + 7 ) % 7 ] ];
		return Array.isArray( slots ) ? slots : [];
	};
}

/**
 * Works out whether the business is open, and when that changes.
 *
 * @param {(offset: number) => Array} slotsFor Slots by day offset.
 * @param {number}                    minutes  Minutes after midnight now.
 * @return {{isOpen: boolean, time: ?string, inDays: ?number}} Status.
 */
export function getStatus( slotsFor, minutes ) {
	// A slot from yesterday that runs past midnight.
	for ( const slot of slotsFor( -1 ) ) {
		const open = toMinutes( slot.open );
		const close = toMinutes( slot.close );

		if ( ! isAllDay( slot ) && close <= open && minutes < close ) {
			return { isOpen: true, time: slot.close, inDays: null };
		}
	}

	for ( const slot of slotsFor( 0 ) ) {
		const open = toMinutes( slot.open );
		const close = toMinutes( slot.close );

		if ( isAllDay( slot ) ) {
			return { isOpen: true, time: null, inDays: null };
		}

		if (
			close <= open ? minutes >= open : minutes >= open && minutes < close
		) {
			return { isOpen: true, time: slot.close, inDays: null };
		}
	}

	for ( let offset = 0; offset <= 7; offset++ ) {
		let next = null;

		for ( const slot of slotsFor( offset ) ) {
			const open = toMinutes( slot.open );

			if (
				( offset > 0 || open > minutes ) &&
				( next === null || open < toMinutes( next ) )
			) {
				next = slot.open;
			}
		}

		if ( next !== null ) {
			return { isOpen: false, time: next, inDays: offset };
		}
	}

	return { isOpen: false, time: null, inDays: null };
}

/**
 * Fills a text template that uses %s or %1$s placeholders, as PHP does.
 *
 * @param {string}   template Template.
 * @param {string[]} values   Values.
 * @return {string} Text.
 */
export function fill( template, values ) {
	let next = 0;

	return String( template ).replace( /%(?:(\d)\$)?s/g, ( match, position ) =>
		String( values[ position ? position - 1 : next++ ] ?? '' )
	);
}

/**
 * Returns the status text: a label (Open now, Closed) and a detail.
 *
 * @param {Object} status  Result of getStatus().
 * @param {Object} context Status context (labels, templates, times, weekdays).
 * @param {Object} now     Result of getNow().
 * @return {{label: string, detail: string, state: string}} Text.
 */
export function describeStatus( status, context, now ) {
	const time = status.time
		? ( context.times?.[ status.time ] ?? status.time )
		: '';
	let detail = '';

	if ( context.showDetail && time ) {
		if ( status.isOpen ) {
			detail = fill( context.templates.closes, [ time ] );
		} else if ( status.inDays === 0 ) {
			detail = fill( context.templates.opensToday, [ time ] );
		} else if ( status.inDays === 1 ) {
			detail = fill( context.templates.opensTomorrow, [ time ] );
		} else {
			detail = fill( context.templates.opensOn, [
				context.weekdays[ ( now.day + status.inDays ) % 7 ],
				time,
			] );
		}
	}

	return {
		label: status.isOpen ? context.labels.open : context.labels.closed,
		detail,
		state: status.isOpen ? 'open' : 'closed',
	};
}

/**
 * Whether a row of the hours list is visible on this date.
 *
 * @param {Object} context Row context.
 * @param {Object} now     Result of getNow().
 * @return {boolean} Whether to show it.
 */
export function isRowShown( context, now ) {
	return addon.isRowShown ? addon.isRowShown( context, now ) : true;
}

/**
 * Works out the status and its text for a status context.
 *
 * @param {Object} context Status context.
 * @param {Object} now     Result of getNow().
 * @return {{isOpen: boolean, label: string, detail: string, state: string}} Status and text.
 */
export function computeStatus( context, now ) {
	let slotsFor = weeklySlots( context.hours, now.day );

	if ( addon.slotsFor ) {
		slotsFor = addon.slotsFor( slotsFor, context, now );
	}

	const status = getStatus( slotsFor, now.minutes );
	let text = describeStatus( status, context, now );

	if ( addon.statusText ) {
		text = addon.statusText( text, status, context, now );
	}

	return { isOpen: status.isOpen, ...text };
}
