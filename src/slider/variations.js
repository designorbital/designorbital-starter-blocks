/**
 * Ready-made sliders in the inserter. Colors and sizes are plain values, so
 * they work on any theme, and every one can be changed afterwards. Add-ons
 * can add their own.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { cover, quote } from '@wordpress/icons';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/slider/variations';

const SLIDE = 'designorbital-starter-blocks/slide';

const CENTERED = {
	type: 'flex',
	orientation: 'vertical',
	justifyContent: 'center',
	verticalAlignment: 'center',
};

const centeredText = { typography: { textAlign: 'center' } };

const times = ( count, make ) => Array.from( { length: count }, make );

const heroSlide = () => [
	SLIDE,
	{
		layout: CENTERED,
		style: {
			color: { background: '#1e1e1e', text: '#ffffff' },
			dimensions: { minHeight: '520px' },
			spacing: {
				padding: {
					top: '64px',
					bottom: '64px',
					left: '48px',
					right: '48px',
				},
			},
		},
	},
	[
		[
			'core/heading',
			{
				level: 2,
				style: centeredText,
				placeholder: __(
					'Slide heading',
					'designorbital-starter-blocks'
				),
			},
		],
		[
			'core/paragraph',
			{
				style: centeredText,
				placeholder: __(
					'A short line about this slide.',
					'designorbital-starter-blocks'
				),
			},
		],
		[
			'core/buttons',
			{ layout: { type: 'flex', justifyContent: 'center' } },
			[ [ 'core/button' ] ],
		],
	],
];

const testimonialSlide = () => [
	SLIDE,
	{
		layout: CENTERED,
		style: {
			color: { background: '#f6f7f7' },
			border: { radius: '12px' },
			spacing: {
				padding: {
					top: '40px',
					bottom: '40px',
					left: '40px',
					right: '40px',
				},
			},
		},
	},
	[
		[
			'core/paragraph',
			{
				style: {
					typography: { textAlign: 'center', fontSize: '20px' },
				},
				placeholder: __(
					'What the customer said.',
					'designorbital-starter-blocks'
				),
			},
		],
		[
			'core/paragraph',
			{
				style: {
					typography: { textAlign: 'center', fontWeight: '600' },
				},
				placeholder: __(
					'Name, Company',
					'designorbital-starter-blocks'
				),
			},
		],
	],
];

const variations = [
	{
		name: 'hero',
		title: __( 'Hero Slider', 'designorbital-starter-blocks' ),
		description: __(
			'Full-width slides with a heading, text and a button.',
			'designorbital-starter-blocks'
		),
		icon: cover,
		attributes: {
			align: 'full',
			settings: {
				autoplay: true,
				end: 'loop',
				paginationPosition: 'overlay',
				paginationColor: '#ffffff',
			},
		},
		innerBlocks: times( 3, heroSlide ),
		scope: [ 'inserter' ],
	},
	{
		name: 'testimonials',
		title: __( 'Testimonials Slider', 'designorbital-starter-blocks' ),
		description: __(
			'Customer quotes, one at a time.',
			'designorbital-starter-blocks'
		),
		icon: quote,
		attributes: {
			settings: {
				arrowsPosition: 'bottom',
			},
		},
		innerBlocks: times( 4, testimonialSlide ),
		scope: [ 'inserter' ],
	},
	...( addon.VARIATIONS ?? [] ),
];

export default variations;
