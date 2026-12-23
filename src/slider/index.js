/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { InnerBlocks } from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import variations from './variations';

const icon = (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<path d="M7 5.5h10A1.5 1.5 0 0 1 18.5 7v8a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 15V7A1.5 1.5 0 0 1 7 5.5Zm0 1.5v8h10V7H7ZM2 8h2v6H2V8Zm18 0h2v6h-2V8ZM9.5 18.5h1v1h-1v-1Zm2 0h1v1h-1v-1Zm2 0h1v1h-1v-1Z" />
	</svg>
);

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	// Only the slides are saved; render.php adds the slider around them.
	save: () => <InnerBlocks.Content />,
	variations,
	// The preview in the inserter.
	example: {
		innerBlocks: [
			{
				name: 'designorbital-starter-blocks/slide',
				attributes: {
					layout: {
						type: 'flex',
						orientation: 'vertical',
						justifyContent: 'center',
						verticalAlignment: 'center',
					},
					style: {
						color: { background: '#1e293b', text: '#ffffff' },
						dimensions: { minHeight: '260px' },
					},
				},
				innerBlocks: [
					{
						name: 'core/heading',
						attributes: {
							level: 3,
							content: __(
								'Your first slide',
								'designorbital-starter-blocks'
							),
						},
					},
				],
			},
			{ name: 'designorbital-starter-blocks/slide' },
			{ name: 'designorbital-starter-blocks/slide' },
		],
		viewportWidth: 600,
	},
} );
