/**
 * Responsive Columns: a width per screen size for each Column. The classes
 * and variables on the front end are added in
 * includes/extensions/responsive-columns.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RangeControl, SelectControl } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import ScreenSizePicker from '../shared/screen-size-picker';
import {
	SCREEN_SIZES,
	getInheritedValue,
	setSizeValue,
} from '../shared/screen-sizes';

export const WIDTH_ATTRIBUTE = 'dosbResponsiveWidth';

// Must match dosb_responsive_columns_width_values() in PHP.
const WIDTH_PATTERN = /^\d{1,3}(\.\d{1,2})?%$/;
const CORE_WIDTH_PATTERN = /^\d{1,4}(\.\d{1,4})?(px|%|em|rem|vw|vh)$/;
const CUSTOM = 'custom';
const PRESETS = [
	'100%',
	'75%',
	'66.66%',
	'60%',
	'50%',
	'40%',
	'33.33%',
	'25%',
	'20%',
];

const isValidWidth = ( value ) =>
	value === 'auto' ||
	( WIDTH_PATTERN.test( value ?? '' ) &&
		parseFloat( value ) > 0 &&
		parseFloat( value ) <= 100 );

const widthLabel = ( value ) =>
	value === 'auto'
		? __( "Auto (Column's own width)", 'designorbital-starter-blocks' )
		: value;

/**
 * Returns the classes and variables for a Column's saved widths. Mirrors
 * dosb_responsive_columns_width_style() in PHP.
 *
 * @param {Object|undefined} saved     Widths keyed by screen size.
 * @param {string|undefined} coreWidth The Column's own width.
 * @param {string}           gap       Gap of the Columns block, as CSS.
 * @return {{classes: string[], style: Object}} Classes and variables.
 */
export function getWidthStyle( saved, coreWidth, gap ) {
	const own = CORE_WIDTH_PATTERN.test( coreWidth ?? '' ) ? coreWidth : '';
	const classes = [];
	const style = {};

	SCREEN_SIZES.forEach( ( { value: size } ) => {
		const value = saved?.[ size ];

		if ( ! isValidWidth( value ) ) {
			return;
		}

		let basis;
		let grow = '0';

		if ( value === 'auto' ) {
			basis = own || '0%';
			grow = own ? '0' : '1';
		} else if ( parseFloat( value ) >= 100 ) {
			basis = '100%';
		} else {
			const share =
				Math.round( ( 1 - parseFloat( value ) / 100 ) * 10000 ) / 10000;

			basis = `calc(${ value } - ${ gap } * ${ share })`;
		}

		classes.push( `dosb-col-w-${ size }` );
		style[ `--dosb-colw-${ size }` ] = basis;
		style[ `--dosb-colg-${ size }` ] = grow;
	} );

	return { classes, style };
}

/**
 * The Column's panel.
 *
 * @param {Object}                 props
 * @param {Object}                 props.attributes    Block attributes.
 * @param {(next: Object) => void} props.setAttributes Sets block attributes.
 */
export function ColumnWidthPanel( { attributes, setAttributes } ) {
	const [ size, setSize ] = useState( 'base' );
	const [ customSizes, setCustomSizes ] = useState( {} );
	const saved = attributes[ WIDTH_ATTRIBUTE ];
	const value = saved?.[ size ] ?? '';
	const isCustom =
		customSizes[ size ] ||
		( value !== '' && value !== 'auto' && ! PRESETS.includes( value ) );
	const inherited = getInheritedValue( saved, size );

	const setValue = ( next ) =>
		setAttributes( {
			[ WIDTH_ATTRIBUTE ]: setSizeValue( saved, size, next ),
		} );

	const onSelect = ( next ) => {
		setCustomSizes( { ...customSizes, [ size ]: next === CUSTOM } );

		if ( next !== CUSTOM ) {
			setValue( next );
		}
	};

	return (
		<InspectorControls>
			<PanelBody
				title={ __(
					'Responsive Width (DesignOrbital)',
					'designorbital-starter-blocks'
				) }
				initialOpen={ false }
			>
				<div className="dosb-responsive-columns">
					<ScreenSizePicker
						value={ size }
						onChange={ setSize }
						filled={ Object.keys( saved ?? {} ) }
					/>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Width', 'designorbital-starter-blocks' ) }
						help={ __(
							"Applies from this size up and leaves room for the gaps, so widths that add up to a full row share it. Choose Auto at a larger size to go back to the Column's own width.",
							'designorbital-starter-blocks'
						) }
						value={ isCustom ? CUSTOM : value }
						options={ [
							{
								value: '',
								label: inherited
									? sprintf(
											/* translators: %s: width from a smaller screen size. */
											__(
												'Inherit (%s)',
												'designorbital-starter-blocks'
											),
											widthLabel( inherited )
										)
									: __(
											'Default (follows Columns)',
											'designorbital-starter-blocks'
										),
							},
							{ value: 'auto', label: widthLabel( 'auto' ) },
							...PRESETS.map( ( preset ) => ( {
								value: preset,
								label: preset,
							} ) ),
							{
								value: CUSTOM,
								label: __(
									'Custom',
									'designorbital-starter-blocks'
								),
							},
						] }
						onChange={ onSelect }
					/>
					{ isCustom && (
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Custom width (%)',
								'designorbital-starter-blocks'
							) }
							min={ 1 }
							max={ 100 }
							value={ value ? parseFloat( value ) : undefined }
							onChange={ ( next ) =>
								setValue( next ? `${ next }%` : '' )
							}
						/>
					) }
				</div>
			</PanelBody>
		</InspectorControls>
	);
}
