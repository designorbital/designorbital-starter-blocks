/**
 * Start blank: simple layouts made of core blocks, shown by the placeholder.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { row as rowIcon, stack, table } from '@wordpress/icons';

const DAY_NAME = 'designorbital-starter-blocks/day-name';
const DAY_HOURS = 'designorbital-starter-blocks/day-hours';
const HOURS_DAYS = 'designorbital-starter-blocks/hours-days';

// The small gap keeps the hours on one line in a narrow column.
const row = ( spacing = {} ) => [
	'core/group',
	{
		style: { spacing: { blockGap: '0.75em', ...spacing } },
		layout: {
			type: 'flex',
			flexWrap: 'nowrap',
			justifyContent: 'space-between',
		},
	},
	[ [ DAY_NAME ], [ DAY_HOURS ] ],
];

const variations = [
	{
		name: 'row',
		title: __( 'Day and hours in a row', 'designorbital-starter-blocks' ),
		description: __(
			'Each day on one line, the hours on the right.',
			'designorbital-starter-blocks'
		),
		icon: rowIcon,
		scope: [ 'block' ],
		innerBlocks: [ [ HOURS_DAYS, {}, [ row() ] ] ],
	},
	{
		name: 'stacked',
		title: __( 'Day above its hours', 'designorbital-starter-blocks' ),
		description: __(
			'The day’s name with its hours below it.',
			'designorbital-starter-blocks'
		),
		icon: stack,
		scope: [ 'block' ],
		innerBlocks: [
			[
				HOURS_DAYS,
				{ style: { spacing: { blockGap: '1em' } } },
				[
					[
						'core/group',
						{
							style: { spacing: { blockGap: '0.15em' } },
							layout: { type: 'flex', orientation: 'vertical' },
						},
						[ [ DAY_NAME ], [ DAY_HOURS ] ],
					],
				],
			],
		],
	},
	{
		name: 'table',
		title: __( 'Table with lines', 'designorbital-starter-blocks' ),
		description: __(
			'Each day in a row with a line below it.',
			'designorbital-starter-blocks'
		),
		icon: table,
		scope: [ 'block' ],
		innerBlocks: [
			[
				HOURS_DAYS,
				{ style: { spacing: { blockGap: '0' } } },
				[
					row( {
						padding: { top: '0.6em', bottom: '0.6em' },
					} ),
					[
						'core/separator',
						{
							style: {
								spacing: { margin: { top: '0', bottom: '0' } },
							},
						},
					],
				],
			],
		],
	},
];

export default variations;
