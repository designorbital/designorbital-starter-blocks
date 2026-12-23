/**
 * Price Options: the buttons of a Price Switcher. The options themselves are
 * edited on the Price Switcher; here the buttons show another option's prices.
 */

/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import {
	InspectorControls,
	useBlockProps,
	useSettings,
} from '@wordpress/block-editor';
import { BaseControl, ColorPalette, PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { buttons } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { toCssColor, toPickedColor, toSavedColor } from '../shared/color-value';
import useSelectedOption from '../shared/price-switcher/selected';
import metadata from './block.json';
import './style.scss';

function Edit( {
	attributes,
	setAttributes,
	clientId,
	context,
	__unstableLayoutClassNames: layoutClassNames,
} ) {
	const { activeBackground, activeColor } = attributes;
	const options = context[ 'dosb/priceOptions' ] ?? [];
	const [ palette = [] ] = useSettings( 'color.palette' );
	const [ current, setCurrent ] = useSelectedOption(
		clientId,
		context[ 'dosb/priceSelected' ],
		options.length
	);

	const colorControl = ( name, value, label ) => (
		<BaseControl __nextHasNoMarginBottom>
			<BaseControl.VisualLabel>{ label }</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={ label }
				colors={ palette }
				value={ toPickedColor( value, palette ) }
				onChange={ ( color ) =>
					setAttributes( {
						[ name ]: toSavedColor( color, palette ),
					} )
				}
			/>
		</BaseControl>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __(
						'Selected option',
						'designorbital-starter-blocks'
					) }
				>
					{ colorControl(
						'activeBackground',
						activeBackground,
						__( 'Background', 'designorbital-starter-blocks' )
					) }
					{ colorControl(
						'activeColor',
						activeColor,
						__( 'Text color', 'designorbital-starter-blocks' )
					) }
				</PanelBody>
			</InspectorControls>
			<div
				{ ...useBlockProps( {
					className: layoutClassNames,
					style: {
						'--dosb-price-active-background':
							toCssColor( activeBackground ),
						'--dosb-price-active-color': toCssColor( activeColor ),
					},
				} ) }
			>
				{ options.map( ( option, index ) => (
					<button
						key={ index }
						type="button"
						className="dosb-price-option"
						aria-pressed={ index === current }
						onClick={ () => setCurrent( index ) }
					>
						<span className="dosb-price-option__label">
							{ option.label }
						</span>
						{ option.note && (
							<span className="dosb-price-option__note">
								{ option.note }
							</span>
						) }
					</button>
				) ) }
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	icon: buttons,
	edit: Edit,
	save: () => null,
} );
