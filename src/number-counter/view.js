/**
 * Number Counter front end (Interactivity API): counts from the start number
 * to the end number when the counter scrolls into view. render.php prints
 * the end number, so the page reads correctly without JavaScript, and
 * visitors who prefer reduced motion simply see it.
 *
 * The block's context (from dosb_number_counter_context()) holds:
 *   start, end    Numbers to count between.
 *   decimals      Decimal places.
 *   decimalPoint  The site's decimal point.
 *   thousandsSep  The site's thousands separator, or '' for none.
 *   duration      Length of the count, in milliseconds.
 *   repeat        Whether to count again each time it scrolls into view.
 *   text          The number on show.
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
import { easeOut, formatNumber } from './format';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/number-counter/view';

const reducedMotion = () =>
	window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * Returns the text of a number.
 *
 * @param {number} value   Number.
 * @param {Object} context Counter context.
 * @return {string} Text.
 */
const textOf = ( value, context ) =>
	addon.format?.( value, context ) ?? formatNumber( value, context );

store( 'designorbital-starter-blocks/number-counter', {
	callbacks: {
		start() {
			if ( reducedMotion() || ! ( 'IntersectionObserver' in window ) ) {
				return;
			}

			const context = getContext();
			const { ref } = getElement();

			// Each count gets an ID, so a newer one stops an older one.
			let current = 0;

			const reset = withScope( () => {
				current++;

				if ( ! addon.reset?.( ref, context ) ) {
					context.text = textOf( context.start, context );
				}
			} );

			const count = withScope( () => {
				const id = ++current;

				if ( addon.animate?.( ref, context ) ) {
					return;
				}

				const ease = addon.easing?.( context ) ?? easeOut;
				const { start, end, duration } = context;
				let began = null;

				const step = withScope( ( time ) => {
					if ( id !== current ) {
						return;
					}

					began ??= time;
					const progress = Math.min( 1, ( time - began ) / duration );

					context.text = textOf(
						progress < 1
							? start + ( end - start ) * ease( progress )
							: end,
						context
					);

					if ( progress < 1 ) {
						window.requestAnimationFrame( step );
					}
				} );

				window.requestAnimationFrame( step );
			} );

			const begin = () => {
				const delay = addon.delay?.( context ) ?? 0;

				if ( delay > 0 ) {
					const id = current;
					setTimeout( () => id === current && count(), delay );
				} else {
					count();
				}
			};

			reset();

			const observer = new window.IntersectionObserver(
				( entries ) => {
					entries.forEach( ( entry ) => {
						if ( entry.isIntersecting ) {
							begin();

							if ( ! context.repeat ) {
								observer.disconnect();
							}
						} else if ( context.repeat ) {
							reset();
						}
					} );
				},
				{ threshold: 0.4 }
			);

			observer.observe( ref );
		},
	},
} );
