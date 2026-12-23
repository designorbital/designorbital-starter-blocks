/**
 * Opening Hours: holds a design made of WordPress blocks, with an Hours Days
 * block that repeats one day's design for the whole week.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { scheduled } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import './style.scss';
import Edit from './edit';
import save from './save';
import variations from './variations';

// SVG icon: a Dashicon from block.json does not show inside the editor canvas.
registerBlockType( metadata.name, {
	icon: scheduled,
	edit: Edit,
	save,
	variations,
	// The preview in the inserter.
	example: {
		attributes: { className: 'is-style-card' },
		innerBlocks: [
			{
				name: 'core/heading',
				attributes: {
					level: 3,
					content: __(
						'Opening Hours',
						'designorbital-starter-blocks'
					),
				},
			},
			{
				name: 'designorbital-starter-blocks/open-status',
				attributes: { className: 'is-style-pill', marker: 'dot' },
			},
			{
				name: 'designorbital-starter-blocks/hours-days',
				attributes: { className: 'is-style-clean' },
				innerBlocks: [
					{
						name: 'core/group',
						attributes: {
							layout: {
								type: 'flex',
								flexWrap: 'nowrap',
								justifyContent: 'space-between',
							},
						},
						innerBlocks: [
							{ name: 'designorbital-starter-blocks/day-name' },
							{ name: 'designorbital-starter-blocks/day-hours' },
						],
					},
				],
			},
		],
		viewportWidth: 480,
	},
} );
