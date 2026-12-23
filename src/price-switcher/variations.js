/**
 * Where a new Price Switcher starts from. Only the options differ; the cards
 * are WordPress blocks that follow the theme.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { calendar, resizeCornerNE } from '@wordpress/icons';

// Written in full: the Pro build replaces the bare slug, which is the text
// domain, with its own.
const OPTIONS = 'designorbital-starter-blocks/price-options';
const PRICE = 'designorbital-starter-blocks/switch-price';

const card = ( title, prices, suffix = '' ) => [
	'core/group',
	{
		style: {
			spacing: {
				padding: {
					top: '1.5rem',
					right: '1.5rem',
					bottom: '1.5rem',
					left: '1.5rem',
				},
			},
			border: { width: '1px', radius: '8px' },
		},
	},
	[
		[ 'core/heading', { level: 3, content: title } ],
		[ PRICE, { prices, suffix, fontSize: 'x-large' } ],
	],
];

const design = ( ...cards ) => [
	[ OPTIONS, {} ],
	[
		'core/group',
		{ layout: { type: 'grid', minimumColumnWidth: '14rem' } },
		cards,
	],
];

const variations = [
	{
		name: 'sizes',
		title: __( 'Sizes', 'designorbital-starter-blocks' ),
		description: __(
			'Small, medium and large.',
			'designorbital-starter-blocks'
		),
		icon: resizeCornerNE,
		scope: [ 'block' ],
		attributes: {
			label: __( 'Size', 'designorbital-starter-blocks' ),
			options: [
				{ label: __( 'Small', 'designorbital-starter-blocks' ) },
				{ label: __( 'Medium', 'designorbital-starter-blocks' ) },
				{ label: __( 'Large', 'designorbital-starter-blocks' ) },
			],
		},
		innerBlocks: design(
			card( __( 'Basic', 'designorbital-starter-blocks' ), [
				'$40',
				'$55',
				'$70',
			] ),
			card( __( 'Complete', 'designorbital-starter-blocks' ), [
				'$60',
				'$80',
				'$100',
			] )
		),
	},
	{
		name: 'billing',
		title: __( 'Monthly and yearly', 'designorbital-starter-blocks' ),
		description: __(
			'Two ways to pay for a plan.',
			'designorbital-starter-blocks'
		),
		icon: calendar,
		scope: [ 'block' ],
		attributes: {
			label: __( 'Billing', 'designorbital-starter-blocks' ),
			options: [
				{ label: __( 'Monthly', 'designorbital-starter-blocks' ) },
				{
					label: __( 'Yearly', 'designorbital-starter-blocks' ),
					note: __( '2 months free', 'designorbital-starter-blocks' ),
				},
			],
		},
		innerBlocks: design(
			card( __( 'Starter', 'designorbital-starter-blocks' ), [
				'$9',
				'$90',
			] ),
			card( __( 'Team', 'designorbital-starter-blocks' ), [
				'$29',
				'$290',
			] )
		),
	},
];

export default variations;
