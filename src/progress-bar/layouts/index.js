/**
 * Internal Dependencies
 */
import line from './line';
import * as addon from '@dosb/addons/progress-bar/editor';

/**
 * Resolve the layout definition for a block.
 *
 * Every layout is an object with the same shape (see ./line.js):
 *   name, supports, getClasses(), getStyle(), render().
 *
 * Add-ons can provide other layouts; without one, a bar is Line.
 * @param {Object} attributes Block attributes.
 * @return {Object} Layout definition.
 */
export const getLayout = ( attributes ) =>
	addon.getLayout?.( attributes ) ?? line;
