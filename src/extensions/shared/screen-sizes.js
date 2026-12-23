/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { BREAKPOINT_LABELS } from './breakpoint-labels';

// Short names for the size switcher, smallest first.
const SHORT_LABELS = {
	base: 'XS',
	small: 'SM',
	medium: 'MD',
	large: 'LG',
	xlarge: 'XL',
	wide: '2XL',
	huge: '3XL',
};

/**
 * The screen sizes an extension can set a value for, smallest first. Each
 * value applies from its width upward. The extension's PHP passes
 * `window.dosbBreakpoints`.
 */
export const SCREEN_SIZES = [
	{
		value: 'base',
		short: SHORT_LABELS.base,
		label: __( 'Extra small', 'designorbital-starter-blocks' ),
		description: __(
			'Extra small · all widths, until a larger size is set',
			'designorbital-starter-blocks'
		),
	},
	...Object.entries( window.dosbBreakpoints ).map( ( [ name, width ] ) => ( {
		value: name,
		short: SHORT_LABELS[ name ] ?? name,
		label: BREAKPOINT_LABELS[ name ] ?? name,
		description: sprintf(
			/* translators: 1: breakpoint name, 2: width in pixels. */
			__( '%1$s · %2$dpx and up', 'designorbital-starter-blocks' ),
			BREAKPOINT_LABELS[ name ] ?? name,
			width
		),
	} ) ),
];

/**
 * Returns the value a size takes from the nearest smaller size that has one.
 *
 * @param {Object} values Values keyed by size.
 * @param {string} size   Current size.
 * @return {string|undefined} Inherited value, if any.
 */
export function getInheritedValue( values, size ) {
	const index = SCREEN_SIZES.findIndex( ( { value } ) => value === size );

	for ( let i = index - 1; i >= 0; i-- ) {
		const value = values?.[ SCREEN_SIZES[ i ].value ];

		if ( value ) {
			return value;
		}
	}

	return undefined;
}

/**
 * Returns `values` with one size changed, or without it when `value` is empty.
 *
 * @param {Object|undefined} values Values keyed by size.
 * @param {string}           size   Size to change.
 * @param {string}           value  New value.
 * @return {Object|undefined} Updated values, or undefined when none are left.
 */
export function setSizeValue( values, size, value ) {
	const next = { ...values };

	if ( value ) {
		next[ size ] = value;
	} else {
		delete next[ size ];
	}

	return Object.keys( next ).length ? next : undefined;
}
