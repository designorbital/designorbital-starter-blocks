/**
 * Switch Price: one price for each option of the Price Switcher around it.
 * The canvas shows and edits the price of the option on show.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import {
	InspectorControls,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import useSelectedOption from '../shared/price-switcher/selected';
import metadata from './block.json';
import './style.scss';

const icon = (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<path d="M11.25 4h1.5v1.6c2 .25 3.35 1.4 3.65 3.1l-1.6.3c-.25-1.2-1.15-1.9-2.75-1.9-1.5 0-2.45.65-2.45 1.6 0 1.1 1 1.4 2.95 1.75 2.65.5 4.15 1.25 4.15 3.3 0 1.75-1.5 2.95-3.95 3.2V19h-1.5v-2.05c-2.3-.25-3.8-1.45-4.1-3.4l1.6-.3c.3 1.45 1.4 2.25 3.3 2.25 1.85 0 2.95-.65 2.95-1.7 0-1.15-1.05-1.45-3.1-1.85-2.5-.45-4-1.15-4-3.1 0-1.7 1.3-2.95 3.35-3.2V4Z" />
	</svg>
);

function Edit( { attributes, setAttributes, clientId, context } ) {
	const { prices, prefix, suffix } = attributes;
	const options = context[ 'dosb/priceOptions' ] ?? [];
	const [ current ] = useSelectedOption(
		clientId,
		context[ 'dosb/priceSelected' ],
		options.length
	);

	const setPrice = ( index, price ) =>
		setAttributes( {
			prices: options.map( ( option, i ) =>
				i === index ? price : ( prices[ i ] ?? '' )
			),
		} );

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Prices', 'designorbital-starter-blocks' ) }
				>
					{ options.map( ( option, index ) => (
						<TextControl
							key={ index }
							__next40pxDefaultSize
							label={
								option.label ||
								sprintf(
									/* translators: %d: number of the option. */
									__(
										'Option %d',
										'designorbital-starter-blocks'
									),
									index + 1
								)
							}
							value={ prices[ index ] ?? '' }
							onChange={ ( price ) => setPrice( index, price ) }
						/>
					) ) }
					<TextControl
						__next40pxDefaultSize
						label={ __(
							'Text before the price',
							'designorbital-starter-blocks'
						) }
						placeholder={ __(
							'Such as “from”',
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
						label={ __(
							'Text after the price',
							'designorbital-starter-blocks'
						) }
						placeholder={ __(
							'Such as “a month”',
							'designorbital-starter-blocks'
						) }
						value={ suffix }
						onChange={ ( value ) =>
							setAttributes( { suffix: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<p { ...useBlockProps() }>
				{ prefix && (
					<>
						<span className="dosb-switch-price__affix">
							{ prefix }
						</span>{ ' ' }
					</>
				) }
				<RichText
					key={ current }
					tagName="span"
					className="dosb-switch-price__value"
					aria-label={ __( 'Price', 'designorbital-starter-blocks' ) }
					placeholder={ __(
						'Price',
						'designorbital-starter-blocks'
					) }
					allowedFormats={ [] }
					withoutInteractiveFormatting
					disableLineBreaks
					value={ prices[ current ] ?? '' }
					onChange={ ( price ) => setPrice( current, price ) }
				/>
				{ suffix && (
					<>
						{ ' ' }
						<span className="dosb-switch-price__affix">
							{ suffix }
						</span>
					</>
				) }
			</p>
		</>
	);
}

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => null,
} );
