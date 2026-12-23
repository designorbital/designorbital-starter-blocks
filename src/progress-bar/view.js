/**
 * Front end of the Progress Bar block (Interactivity API): when the bar
 * scrolls into view it fills (CSS transition) and its number counts up.
 * Visitors who ask for less motion see the final state at once.
 */
import { getContext, getElement, store } from '@wordpress/interactivity';

/**
 * Internal dependencies
 */
import { easeOut, formatNumber } from '../number-counter/format';

const reduceMotion = () =>
	window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * Counts the number up to its value, over the fill's duration.
 *
 * @param {HTMLElement} block   The block.
 * @param {Object}      context Block context.
 */
const countUp = ( block, context ) => {
	const number = block.querySelector( '.dosb-progress-bar-number' );

	if ( ! number ) {
		return;
	}

	const seconds = parseFloat(
		window
			.getComputedStyle( block )
			.getPropertyValue( '--dosb-progress-bar-duration' )
	);
	const duration = ( Number.isNaN( seconds ) ? 1.5 : seconds ) * 1000;
	const format = ( value ) =>
		formatNumber( value, {
			decimals: 0,
			decimalPoint: '.',
			thousandsSep: context.thousandsSep,
		} );
	const start = window.performance.now();

	const tick = ( now ) => {
		const progress = Math.min( 1, ( now - start ) / duration );

		number.textContent = format(
			Math.round( context.target * easeOut( progress ) )
		);

		if ( progress < 1 ) {
			window.requestAnimationFrame( tick );
		}
	};

	window.requestAnimationFrame( tick );
};

store( 'designorbital-starter-blocks/progress-bar', {
	callbacks: {
		init() {
			const context = getContext();
			const { ref: block } = getElement();

			if ( ! context.animate || ! block ) {
				return;
			}

			if ( reduceMotion() || ! ( 'IntersectionObserver' in window ) ) {
				block.classList.add( 'is-visible' );
				return;
			}

			const number = block.querySelector( '.dosb-progress-bar-number' );

			if ( number ) {
				number.textContent = '0';
			}

			const observer = new window.IntersectionObserver(
				( entries ) => {
					if ( ! entries.some( ( entry ) => entry.isIntersecting ) ) {
						return;
					}

					observer.disconnect();
					block.classList.add( 'is-visible' );
					countUp( block, context );
				},
				{ threshold: 0.25 }
			);

			observer.observe( block );

			return () => observer.disconnect();
		},
	},
} );
