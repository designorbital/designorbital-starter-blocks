/**
 * Front end of the Back to Top block (Interactivity API). One scroll
 * listener serves every button on the page: a floating button shows after
 * the set distance, and a click scrolls to the top (at once for visitors who
 * ask for less motion).
 */
import { getContext, getElement, store } from '@wordpress/interactivity';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/back-to-top/view';

// Every button on the page, with its context.
const buttons = new Map();
let lastY = window.scrollY;
let ticking = false;

const update = () => {
	const y = window.scrollY;
	const max = document.documentElement.scrollHeight - window.innerHeight;
	const scroll = {
		y,
		progress: max > 0 ? Math.min( Math.max( y / max, 0 ), 1 ) : 0,
		up: y < lastY,
	};

	buttons.forEach( ( context, block ) => {
		if ( context.fixed ) {
			const visible =
				addon.isVisible?.( context, scroll ) ?? y > context.showAfter;

			block.classList.toggle( 'is-visible', visible );
		}

		addon.update?.( block, context, scroll );
	} );

	lastY = y;
	ticking = false;
};

const onScroll = () => {
	if ( ! ticking ) {
		ticking = true;
		window.requestAnimationFrame( update );
	}
};

store( 'designorbital-starter-blocks/back-to-top', {
	actions: {
		toTop() {
			const reduce = window.matchMedia(
				'(prefers-reduced-motion: reduce)'
			).matches;

			window.scrollTo( { top: 0, behavior: reduce ? 'auto' : 'smooth' } );
		},
	},
	callbacks: {
		init() {
			const { ref } = getElement();

			if ( ! ref ) {
				return;
			}

			if ( ! buttons.size ) {
				window.addEventListener( 'scroll', onScroll, {
					passive: true,
				} );
				window.addEventListener( 'resize', onScroll, {
					passive: true,
				} );
			}

			buttons.set( ref, getContext() );
			update();

			return () => buttons.delete( ref );
		},
	},
} );
