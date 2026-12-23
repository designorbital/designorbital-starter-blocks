/**
 * WordPress dependencies
 */
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	ToggleControl,
	/* eslint-disable @wordpress/no-unsafe-wp-apis */
	__experimentalNumberControl as NumberControl,
	/* eslint-enable @wordpress/no-unsafe-wp-apis */
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import { formatNumber } from './format';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/number-counter/editor';

const TAGS = [ 'div', 'p', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6' ];

// An add-on may give the end number from elsewhere (it is a hook).
const usePreviewEnd = addon.usePreviewEnd ?? ( () => undefined );

/**
 * Returns the site's number format, from includes/number-counter.php.
 *
 * @return {{decimalPoint: string, thousandsSep: string}} Format.
 */
const siteFormat = () =>
	window.dosbNumberFormat ?? { decimalPoint: '.', thousandsSep: ',' };

export default function Edit( { attributes, setAttributes, context } ) {
	const {
		startNumber,
		endNumber,
		decimals,
		separator,
		prefix,
		suffix,
		duration,
		repeat,
		tagName,
	} = attributes;
	const previewEnd = usePreviewEnd( attributes, context );
	const format = {
		...siteFormat(),
		decimals,
		...( ! separator && { thousandsSep: '' } ),
	};
	const end = previewEnd ?? endNumber;
	const text =
		addon.format?.( end, { ...format, ...attributes } ) ??
		formatNumber( end, format );

	// Classes and styles an add-on adds to the wrapper.
	const extra = addon.getWrapperProps?.( attributes ) ?? {};

	const blockProps = useBlockProps( {
		className: clsx( 'dosb-number-counter', extra.className ),
		style: extra.style,
	} );

	const Tag = TAGS.includes( tagName ) ? tagName : 'div';
	const hasOwnEnd = addon.hasOwnEnd?.( attributes );

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Number', 'designorbital-starter-blocks' ) }
				>
					{ addon.NumberControls && (
						<addon.NumberControls
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
					) }
					<NumberControl
						__next40pxDefaultSize
						label={ __(
							'Start number',
							'designorbital-starter-blocks'
						) }
						value={ startNumber }
						onChange={ ( value ) =>
							setAttributes( {
								startNumber: Number( value ) || 0,
							} )
						}
					/>
					{ ! hasOwnEnd && (
						<NumberControl
							__next40pxDefaultSize
							label={ __(
								'End number',
								'designorbital-starter-blocks'
							) }
							value={ endNumber }
							onChange={ ( value ) =>
								setAttributes( {
									endNumber: Number( value ) || 0,
								} )
							}
						/>
					) }
					<RangeControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Decimal places',
							'designorbital-starter-blocks'
						) }
						value={ decimals }
						min={ 0 }
						max={ 3 }
						onChange={ ( value ) =>
							setAttributes( { decimals: value ?? 0 } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Thousands separator',
							'designorbital-starter-blocks'
						) }
						help={ __(
							"Uses your site's number format, such as 12,500.",
							'designorbital-starter-blocks'
						) }
						checked={ separator }
						onChange={ ( value ) =>
							setAttributes( { separator: value } )
						}
					/>
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Prefix', 'designorbital-starter-blocks' ) }
						help={ __(
							'Shown before the number, such as $.',
							'designorbital-starter-blocks'
						) }
						value={ prefix }
						onChange={ ( value ) =>
							setAttributes( { prefix: value } )
						}
					/>
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Suffix', 'designorbital-starter-blocks' ) }
						help={ __(
							'Shown after the number, such as + or %.',
							'designorbital-starter-blocks'
						) }
						value={ suffix }
						onChange={ ( value ) =>
							setAttributes( { suffix: value } )
						}
					/>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'HTML element',
							'designorbital-starter-blocks'
						) }
						value={ Tag }
						options={ TAGS.map( ( tag ) => ( {
							value: tag,
							label: `<${ tag }>`,
						} ) ) }
						onChange={ ( value ) =>
							setAttributes( { tagName: value } )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Animation', 'designorbital-starter-blocks' ) }
				>
					<RangeControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Duration (seconds)',
							'designorbital-starter-blocks'
						) }
						value={ duration }
						min={ 0.5 }
						max={ 10 }
						step={ 0.5 }
						onChange={ ( value ) =>
							setAttributes( { duration: value ?? 2 } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Count again each time it comes into view',
							'designorbital-starter-blocks'
						) }
						checked={ repeat }
						onChange={ ( value ) =>
							setAttributes( { repeat: value } )
						}
					/>
					{ addon.AnimationControls && (
						<addon.AnimationControls
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
					) }
				</PanelBody>

				{ addon.Panels && (
					<addon.Panels
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
				) }
			</InspectorControls>

			<Tag { ...blockProps }>
				<span className="dosb-number-counter__value">
					{ prefix && (
						<span className="dosb-number-counter__prefix">
							{ prefix }
						</span>
					) }
					<span className="dosb-number-counter__number">
						{ text }
					</span>
					{ suffix && (
						<span className="dosb-number-counter__suffix">
							{ suffix }
						</span>
					) }
				</span>
			</Tag>
		</>
	);
}
