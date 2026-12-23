/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { calendar } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import './style.scss';
import Edit from './edit';

// SVG icon: a Dashicon from block.json does not show inside the editor canvas.
registerBlockType( metadata.name, {
	icon: calendar,
	edit: Edit,
	save: () => null,
} );
