/**
 * Hours Days: repeats its inner blocks once for every day (or group of days
 * with the same hours), like core's Post Template.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { listView } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import save from './save';
import './style.scss';

// SVG icon: a Dashicon from block.json does not show inside the editor canvas.
registerBlockType( metadata.name, { icon: listView, edit: Edit, save } );
