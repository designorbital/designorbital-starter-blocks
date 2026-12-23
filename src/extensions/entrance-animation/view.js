/**
 * Entrance Animation on the site: tells the stylesheet when a block comes into
 * view.
 *
 * A plain script on purpose. The blocks belong to WordPress and can hold
 * anything, so they are not handed to the Interactivity API: that would take
 * over all the content in them, and an Image has its own interactivity.
 *
 * The state is an attribute, not a class, because other scripts may rewrite a
 * block's classes: "wait" is hidden, "in" plays the effect, "done" just shows.
 */

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/extensions/entrance-animation/view';

const STATE = 'data-dosb-entrance';
const SELECTOR = addon.SELECTOR ?? '.dosb-entrance';

// How much must show, of the block or of the screen. The small steps are for
// blocks much taller than the screen.
const VISIBLE = 0.1;
const STEPS = [ 0, 0.01, 0.02, 0.05, VISIBLE ];

const known = new WeakSet();

const observer = new window.IntersectionObserver(
	( entries ) => {
		const arriving = [];

		entries.forEach( ( entry ) => {
			const { target } = entry;

			if ( target.getAttribute( STATE ) !== 'wait' ) {
				return;
			}

			if ( ! entry.isIntersecting ) {
				// Already above the screen, after a reload half-way down the page.
				if ( entry.boundingClientRect.bottom < 0 ) {
					target.setAttribute( STATE, 'done' );
					observer.unobserve( target );
				}
				return;
			}

			if (
				entry.intersectionRatio >= VISIBLE ||
				entry.intersectionRect.height >= window.innerHeight * VISIBLE
			) {
				arriving.push( target );
			}
		} );

		addon.beforePlay?.( arriving );

		arriving.forEach( ( element ) => {
			element.setAttribute( STATE, 'in' );

			if ( ! addon.keepWatching?.( element ) ) {
				observer.unobserve( element );
			}
		} );
	},
	{ threshold: STEPS }
);

const watch = ( element ) => {
	if ( known.has( element ) ) {
		return;
	}

	known.add( element );

	// A copy of a block that has already appeared keeps its state.
	if ( [ 'in', 'done' ].includes( element.getAttribute( STATE ) ) ) {
		return;
	}

	element.setAttribute( STATE, 'wait' );
	observer.observe( element );
};

const watchAll = ( root ) => {
	if ( root.matches( SELECTOR ) ) {
		watch( root );
	}

	root.querySelectorAll( SELECTOR ).forEach( watch );
};

// With reduced motion, the stylesheet hides nothing and plays nothing.
if ( ! window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
	watchAll( document.body );

	// Blocks added later, such as the next page of a Query Loop.
	new window.MutationObserver( ( changes ) =>
		changes.forEach( ( { addedNodes } ) =>
			addedNodes.forEach(
				( node ) =>
					node.nodeType === window.Node.ELEMENT_NODE &&
					watchAll( node )
			)
		)
	).observe( document.body, { childList: true, subtree: true } );
}
