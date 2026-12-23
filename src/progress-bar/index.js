/**
 * Progress Bar block. Server-rendered (render.php), so only its settings are
 * saved in the post.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import { progressBar as icon } from './icons';
import './style.scss';

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => null,
	// The preview in the inserter.
	example: {
		attributes: {
			progressBarThickness: 14,
			progressBarFillColor: '#2563eb',
			progressBarStriped: true,
		},
		viewportWidth: 400,
	},
} );
