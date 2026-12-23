/**
 * Image Comparison block. Server-rendered (render.php), so only its settings
 * are saved in the post.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { flipHorizontal as icon } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import afterUrl from './images/comparison-after.webp';
import beforeUrl from './images/comparison-before.webp';
import './style.scss';

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => null,
	// The preview in the inserter.
	example: {
		attributes: {
			beforeUrl,
			afterUrl,
			showLabels: true,
			style: { border: { radius: '16px' } },
		},
		viewportWidth: 600,
	},
} );
