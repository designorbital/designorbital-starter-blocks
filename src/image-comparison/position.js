/**
 * Divider position helpers, shared by the front end and Pro add-ons.
 */

/**
 * Sets the divider position, as a number and as CSS.
 *
 * @param {Object} context  Comparison context.
 * @param {number} position Position, in percent.
 */
export function setPosition( context, position ) {
	const value =
		Math.round( Math.min( 100, Math.max( 0, position ) ) * 10 ) / 10;

	context.position = value;
	context.offset = `${ value }%`;
}

/**
 * Returns the position of a pointer over the comparison, in percent.
 *
 * @param {HTMLElement}  frame    The images' frame.
 * @param {PointerEvent} event    Pointer event.
 * @param {boolean}      vertical Whether the divider moves up and down.
 * @return {number} Position.
 */
export function positionFromEvent( frame, event, vertical ) {
	const box = frame.getBoundingClientRect();

	return vertical
		? ( ( event.clientY - box.top ) / box.height ) * 100
		: ( ( event.clientX - box.left ) / box.width ) * 100;
}
