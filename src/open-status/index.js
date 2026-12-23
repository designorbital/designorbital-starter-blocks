/**
 * Open Status: whether the business is open now, and when that changes.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { store } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import './style.scss';

// SVG icon: a Dashicon from block.json does not show inside the editor canvas.
registerBlockType( metadata.name, {
	icon: store,
	edit: Edit,
	save: () => null,
	// The preview in the inserter.
	example: {
		attributes: { className: 'is-style-pill', marker: 'dot' },
		viewportWidth: 520,
	},
} );
