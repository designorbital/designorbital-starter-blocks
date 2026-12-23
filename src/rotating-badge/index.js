/**
 * Rotating Badge block. Server-rendered (render.php); only the settings and
 * the centre block are saved in the post.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import { rotateRight as icon } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import './style.scss';

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => <InnerBlocks.Content />,
	// The preview in the inserter.
	example: {
		innerBlocks: [
			{ name: 'core/heading', attributes: { level: 3, content: '25+' } },
		],
		viewportWidth: 320,
	},
} );
