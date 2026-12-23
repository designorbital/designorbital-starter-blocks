/**
 * Countdown Timer front end (Interactivity API): one shared tick, once a
 * second, for every countdown on the page. render.php prints the starting
 * values, so the countdown reads correctly before this runs and without
 * JavaScript.
 *
 * The block's context (from dosb_countdown_context()) holds:
 *   end        End time, in milliseconds since 1970 (UTC).
 *   units      Units on show, largest first.
 *   twoDigits  Whether to pad values to two digits.
 *   expiry     What happens at zero: "keep", "show" (the content after the
 *              units) or "hide" (the whole block).
 *   text       The numbers on show, keyed by unit.
 *   showAfter  Whether the content after the units is on show.
 *   hidden     Whether the whole block is hidden.
 */

/**
 * WordPress dependencies
 */
import {
	getContext,
	getElement,
	store,
	withScope,
} from '@wordpress/interactivity';

/**
 * Internal dependencies
 */
import { formatValue, getValues } from './time';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/countdown/view';

const timers = [];

/**
 * Shows what comes after zero.
 *
 * @param {Object} context Countdown context.
 */
function finish( context ) {
	if ( context.expiry === 'hide' ) {
		context.hidden = true;
	} else if ( context.expiry === 'show' ) {
		context.showAfter = true;
	}
}

/**
 * Updates one countdown.
 *
 * @param {Object} timer Countdown context, element and last values.
 * @param {number} now   Current time in milliseconds.
 */
function update( timer, now ) {
	const { context, ref } = timer;
	const end = Number( context.end );

	if ( ! end ) {
		return;
	}

	const values = getValues( end - now, context.units );
	const changed = context.units.filter(
		( unit ) => values[ unit ] !== timer.values[ unit ]
	);

	if ( changed.length ) {
		timer.values = values;
		context.text = Object.fromEntries(
			context.units.map( ( unit ) => [
				unit,
				formatValue( values[ unit ], context.twoDigits ),
			] )
		);
	}

	addon.update?.( ref, values, changed );

	if ( end > now ) {
		timer.ended = false;
	} else if ( ! timer.ended ) {
		timer.ended = true;

		// An add-on may start the next round instead.
		if ( ! addon.end?.( context ) ) {
			finish( context );
		}
	}
}

function tick() {
	const now = Date.now();

	timers.forEach( ( timer ) => timer.update( now ) );

	// Next tick on the turn of the second, so every countdown moves together.
	setTimeout( tick, 1000 - ( Date.now() % 1000 ) );
}

store( 'designorbital-starter-blocks/countdown', {
	callbacks: {
		start() {
			const context = getContext();
			const { ref } = getElement();
			const timer = { context, ref, ended: false, values: {} };

			addon.prepare?.( context );

			// Runs from the shared tick, outside this block's scope.
			timer.update = withScope( ( now ) => update( timer, now ) );
			timers.push( timer );

			if ( timers.length === 1 ) {
				tick();
			} else {
				timer.update( Date.now() );
			}
		},
	},
} );
