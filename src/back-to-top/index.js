/**
 * Back to Top block. Server-rendered (render.php), so only its settings are
 * saved in the post.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { arrowUp as icon } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import './style.scss';
import './editor.scss';

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => null,
	// The preview in the inserter.
	example: {
		attributes: {
			backToTopPlacement: 'static',
			backToTopDisplay: 'icon-text',
			style: {
				color: { background: '#1c1c1c', text: '#ffffff' },
				border: { radius: '999px' },
				spacing: {
					padding: {
						top: '12px',
						bottom: '12px',
						left: '20px',
						right: '20px',
					},
				},
			},
		},
		viewportWidth: 400,
	},
} );
