/**
 * Price Switcher: a container whose Price Options buttons change every Switch
 * Price inside it. The rest is made of WordPress blocks.
 */

/**
 * WordPress dependencies
 */
import { InnerBlocks } from '@wordpress/block-editor';
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import './editor.scss';
import variations from './variations';

const icon = (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<path
			fillRule="evenodd"
			d="M5 4h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 1.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h7v-4H5ZM3 14h10v1.5H3V14Zm0 4h7v1.5H3V18Zm13.75-5h1.5v1.1c1.2.2 2 .9 2.2 2l-1.45.3c-.15-.6-.6-.95-1.4-.95-.75 0-1.2.3-1.2.75 0 .5.4.65 1.5.85 1.7.3 2.7.85 2.7 2.15 0 1.1-.9 1.9-2.35 2.1V22h-1.5v-1.2c-1.35-.2-2.25-.95-2.45-2.15l1.5-.25c.15.7.75 1.05 1.65 1.05.85 0 1.35-.3 1.35-.8s-.4-.7-1.6-.9c-1.65-.3-2.6-.85-2.6-2.1 0-1.05.8-1.8 2.15-2V13Z"
		/>
	</svg>
);

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => <InnerBlocks.Content />,
	variations,
	// The preview in the inserter.
	example: {
		attributes: {
			options: [
				{ label: __( 'Monthly', 'designorbital-starter-blocks' ) },
				{ label: __( 'Yearly', 'designorbital-starter-blocks' ) },
			],
		},
		innerBlocks: [
			{ name: 'designorbital-starter-blocks/price-options' },
			{
				name: 'core/group',
				attributes: {
					style: {
						border: { width: '1px', radius: '8px' },
						spacing: {
							padding: {
								top: '24px',
								bottom: '24px',
								left: '24px',
								right: '24px',
							},
						},
					},
				},
				innerBlocks: [
					{
						name: 'core/heading',
						attributes: {
							level: 3,
							content: __(
								'Basic plan',
								'designorbital-starter-blocks'
							),
						},
					},
					{
						name: 'designorbital-starter-blocks/switch-price',
						attributes: {
							prices: [ '$19', '$190' ],
							fontSize: 'x-large',
						},
					},
				],
			},
		],
		viewportWidth: 480,
	},
} );
