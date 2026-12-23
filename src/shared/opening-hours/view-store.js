/**
 * Front end of the Hours Days and Open Status blocks: one clock for the page,
 * which keeps today's row and the open or closed status right, also on cached
 * pages. The server renders the first view; this only updates it.
 */

/**
 * WordPress dependencies
 */
import { getContext, store } from '@wordpress/interactivity';

/**
 * Internal dependencies
 */
import { computeStatus, DAY_KEYS, getNow, isRowShown } from './status';

const { state } = store( 'dosb-opening-hours', {
	state: {
		now: 0,
		clockStarted: false,
	},
	callbacks: {
		/**
		 * Starts the page's clock once; it ticks every 30 seconds.
		 */
		startClock() {
			if ( state.clockStarted ) {
				return;
			}
			state.clockStarted = true;
			state.now = Date.now();
			setInterval( () => {
				state.now = Date.now();
			}, 30000 );
		},
		/**
		 * Marks the row of today, and shows the rows for this date (Hours Days).
		 */
		syncToday() {
			if ( ! state.now ) {
				return;
			}
			const context = getContext();
			const now = getNow(
				context.timezone,
				context.offset,
				new Date( state.now )
			);
			context.isToday = context.days.includes( DAY_KEYS[ now.day ] );
			context.isShown = isRowShown( context, now );
		},
		/**
		 * Updates the open or closed status (Open Status).
		 */
		syncStatus() {
			if ( ! state.now ) {
				return;
			}
			const context = getContext();
			const result = computeStatus(
				context,
				getNow(
					context.timezone,
					context.offset,
					new Date( state.now )
				)
			);
			context.isOpen = result.isOpen;
			context.label = result.label;
			context.detail = result.detail;
			context.state = result.state;
		},
	},
} );
