/**
 * Today's Date: a "Today's date" source for WordPress's Date block, and a
 * "Today's Date" variation that uses it. The front end is in
 * includes/extensions/todays-date.php.
 */

/**
 * WordPress dependencies
 */
import {
	registerBlockBindingsSource,
	registerBlockVariation,
} from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

// Must match DOSB_TODAYS_DATE_SOURCE in PHP.
const SOURCE = 'designorbital-starter-blocks/todays-date';

registerBlockBindingsSource( {
	name: SOURCE,
	label: __( 'Today’s date', 'designorbital-starter-blocks' ),
	getValues: ( { bindings } ) =>
		Object.fromEntries(
			Object.keys( bindings ).map( ( attribute ) => [
				attribute,
				new Date().toISOString(),
			] )
		),
	canUserEditValue: () => false,
} );

registerBlockVariation( 'core/post-date', {
	name: 'dosb-todays-date',
	title: __( 'Today’s Date', 'designorbital-starter-blocks' ),
	description: __(
		'Shows the current date, for example in a header.',
		'designorbital-starter-blocks'
	),
	keywords: [
		__( 'today', 'designorbital-starter-blocks' ),
		__( 'current date', 'designorbital-starter-blocks' ),
	],
	attributes: {
		metadata: {
			bindings: {
				// Core needs `args` to treat the binding as set.
				datetime: { source: SOURCE, args: { key: 'today' } },
			},
		},
	},
	scope: [ 'inserter', 'transform' ],
	isActive: ( attributes ) =>
		attributes?.metadata?.bindings?.datetime?.source === SOURCE,
} );
