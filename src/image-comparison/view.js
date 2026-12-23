/**
 * Image Comparison front end (Interactivity API): moves the divider by
 * pointer (drag or click), touch and keyboard. render.php prints both images
 * and the start position, so the comparison reads without JavaScript.
 *
 * The block's context (from dosb_image_comparison_context()) holds:
 *   position  Divider position, in percent.
 *   offset    The same, as CSS.
 *   vertical  Whether the divider moves up and down.
 *   dragging  Whether a pointer is dragging it.
 */

/**
 * WordPress dependencies
 */
import { getContext, getElement, store } from '@wordpress/interactivity';

/**
 * Internal dependencies
 */
import { positionFromEvent, setPosition } from './position';

/**
 * Add-ons, which add their own actions to this store.
 */
import '@dosb/addons/image-comparison/view';

store( 'designorbital-starter-blocks/image-comparison', {
	actions: {
		press( event ) {
			// Main button or touch only, and not on a button or link inside
			// (capturing the pointer would take their click away).
			if ( event.button !== 0 || event.target.closest( 'button, a' ) ) {
				return;
			}

			const context = getContext();
			const { ref } = getElement();

			context.dragging = true;
			ref.setPointerCapture?.( event.pointerId );
			setPosition(
				context,
				positionFromEvent( ref, event, context.vertical )
			);
		},

		drag( event ) {
			const context = getContext();

			if ( context.dragging ) {
				const { ref } = getElement();
				setPosition(
					context,
					positionFromEvent( ref, event, context.vertical )
				);
			}
		},

		release() {
			getContext().dragging = false;
		},

		// Keyboard and screen readers, through the range input.
		slide( event ) {
			setPosition( getContext(), Number( event.target.value ) );
		},
	},
} );
