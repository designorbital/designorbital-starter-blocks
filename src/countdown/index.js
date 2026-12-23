/**
 * Countdown Timer block. Server-rendered (render.php), so nothing but inner
 * blocks, if any, is saved in the post.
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
import './style.scss';

const icon = (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<path d="M10 2h4v1.5h-4V2Zm2 3a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm0 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm-.75 2h1.5v4.19l2.78 2.78-1.06 1.06-3.22-3.22V8.5Zm7.47-3.78 1.06 1.06-1.5 1.5-1.06-1.06 1.5-1.5Z" />
	</svg>
);

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => null,
	// The preview in the inserter.
	example: {
		attributes: {
			className: 'is-style-boxed',
			labelSize: 13,
			style: { typography: { fontSize: '36px' } },
		},
		viewportWidth: 480,
	},
} );
