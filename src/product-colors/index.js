/**
 * Product Colors block. Server-rendered (render.php); only the settings are
 * saved in the post.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { color as icon } from '@wordpress/icons';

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
	example: { attributes: { dotSize: 32, dotGap: 12 }, viewportWidth: 400 },
} );
