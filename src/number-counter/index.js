/**
 * Number Counter block. Server-rendered (render.php), so only its settings
 * are saved in the post.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { chartBar as icon } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import './style.scss';

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => null,
	// The preview in the inserter.
	example: {
		attributes: {
			endNumber: 1250,
			suffix: '+',
			style: {
				typography: {
					fontSize: '64px',
					fontWeight: '700',
					textAlign: 'center',
				},
			},
		},
		viewportWidth: 400,
	},
} );
