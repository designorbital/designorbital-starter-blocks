/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	useBlockProps,
	useSettings,
} from '@wordpress/block-editor';
import {
	BaseControl,
	ColorPalette,
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { useInstanceId } from '@wordpress/compose';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/back-to-top/editor';

/**
 * Internal dependencies
 */
import { ICONS } from './icons';

// Settings in a panel, spaced like core's.
const SETTINGS_STYLE = { display: 'grid', gap: 16 };

/**
 * The button in the editor. A floating button shows in place, unless
 * "Preview floating" (not saved) is on.
 *
 * @param {Object}                  props
 * @param {Object}                  props.attributes    Block attributes.
 * @param {(attrs: Object) => void} props.setAttributes Updates attributes.
 */
export default function Edit( { attributes, setAttributes } ) {
	const {
		backToTopPlacement: placement,
		backToTopPosition: position,
		backToTopOffsetX: offsetX,
		backToTopOffsetY: offsetY,
		backToTopDisplay: display,
		backToTopText: text,
		backToTopIconPosition: iconPosition,
		backToTopGap: gap,
		backToTopIcon: icon,
		backToTopIconSize: iconSize,
		backToTopSize: size,
		backToTopIconColor: iconColor,
		backToTopLabel: label,
	} = attributes;
	const [ isPreviewing, setIsPreviewing ] = useState( false );
	const [ palette ] = useSettings( 'color.palette' );
	const instanceId = useInstanceId( Edit, 'dosb-back-to-top' );

	const set = ( name ) => ( value ) => setAttributes( { [ name ]: value } );
	const isFixed = placement !== 'static';
	const hasIcon = display !== 'text';
	const hasText = display !== 'icon';

	const svg = (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={ iconSize }
			height={ iconSize }
			className="dosb-back-to-top-icon"
			viewBox="0 0 256 256"
			aria-hidden="true"
			focusable="false"
		>
			<path d={ ICONS[ icon ] ?? ICONS[ 'arrow-up' ] } />
		</svg>
	);

	const blockProps = useBlockProps( {
		className: clsx(
			`dosb-back-to-top-${
				isFixed && isPreviewing ? 'fixed' : 'static'
			}`,
			`dosb-back-to-top-display-${ display }`,
			{
				[ `dosb-back-to-top-position-${ position }` ]: isFixed,
				[ `dosb-back-to-top-icon-${ iconPosition }` ]:
					hasIcon && hasText && iconPosition !== 'before',
				'is-visible': isFixed && isPreviewing,
			},
			addon.getClasses?.( attributes )
		),
		style: {
			...( hasIcon && {
				'--dosb-back-to-top-size': `${ size }px`,
				'--dosb-back-to-top-icon-size': `${ iconSize }px`,
			} ),
			...( hasIcon &&
				hasText && { '--dosb-back-to-top-gap': `${ gap }px` } ),
			...( isFixed && {
				'--dosb-back-to-top-offset-x': `${ offsetX }px`,
				'--dosb-back-to-top-offset-y': `${ offsetY }px`,
			} ),
			...addon.getStyle?.( attributes ),
		},
	} );

	const range = ( name, rangeLabel, min, max, help ) => (
		<RangeControl
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			label={ rangeLabel }
			help={ help }
			min={ min }
			max={ max }
			value={ attributes[ name ] }
			onChange={ set( name ) }
		/>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Button', 'designorbital-starter-blocks' ) }
				>
					<div style={ SETTINGS_STYLE }>
						<SelectControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Placement',
								'designorbital-starter-blocks'
							) }
							value={ placement }
							options={ [
								{
									value: 'fixed',
									label: __(
										'Floating, in a screen corner',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'static',
									label: __(
										'In place, where the block is',
										'designorbital-starter-blocks'
									),
								},
							] }
							onChange={ set( 'backToTopPlacement' ) }
						/>
						{ isFixed && (
							<>
								<SelectControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									label={ __(
										'Corner',
										'designorbital-starter-blocks'
									) }
									value={ position }
									options={ [
										{
											value: 'right',
											label: __(
												'Bottom right',
												'designorbital-starter-blocks'
											),
										},
										{
											value: 'left',
											label: __(
												'Bottom left',
												'designorbital-starter-blocks'
											),
										},
									] }
									onChange={ set( 'backToTopPosition' ) }
								/>
								{ range(
									'backToTopOffsetX',
									__(
										'Distance from the side (px)',
										'designorbital-starter-blocks'
									),
									0,
									200
								) }
								{ range(
									'backToTopOffsetY',
									__(
										'Distance from the bottom (px)',
										'designorbital-starter-blocks'
									),
									0,
									200
								) }
								{ range(
									'backToTopShowAfter',
									__(
										'Show after scrolling (px)',
										'designorbital-starter-blocks'
									),
									0,
									3000
								) }
								<ToggleControl
									__nextHasNoMarginBottom
									label={ __(
										'Preview floating',
										'designorbital-starter-blocks'
									) }
									help={ __(
										'Shows the button in the corner here in the editor, as on the site. Not saved.',
										'designorbital-starter-blocks'
									) }
									checked={ isPreviewing }
									onChange={ setIsPreviewing }
								/>
							</>
						) }
						{ addon.ButtonControls && (
							<addon.ButtonControls
								attributes={ attributes }
								setAttributes={ setAttributes }
							/>
						) }
					</div>
				</PanelBody>

				<PanelBody
					title={ __( 'Content', 'designorbital-starter-blocks' ) }
					initialOpen={ false }
				>
					<div style={ SETTINGS_STYLE }>
						<SelectControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Show',
								'designorbital-starter-blocks'
							) }
							value={ display }
							options={ [
								{
									value: 'icon',
									label: __(
										'Icon',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'icon-text',
									label: __(
										'Icon and text',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'text',
									label: __(
										'Text',
										'designorbital-starter-blocks'
									),
								},
							] }
							onChange={ set( 'backToTopDisplay' ) }
						/>
						{ hasText && (
							<TextControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ __(
									'Text',
									'designorbital-starter-blocks'
								) }
								value={ text }
								onChange={ set( 'backToTopText' ) }
							/>
						) }
						{ hasIcon && hasText && (
							<>
								<SelectControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									label={ __(
										'Icon position',
										'designorbital-starter-blocks'
									) }
									value={ iconPosition }
									options={ [
										{
											value: 'before',
											label: __(
												'Before the text',
												'designorbital-starter-blocks'
											),
										},
										{
											value: 'after',
											label: __(
												'After the text',
												'designorbital-starter-blocks'
											),
										},
										{
											value: 'above',
											label: __(
												'Above the text',
												'designorbital-starter-blocks'
											),
										},
										{
											value: 'below',
											label: __(
												'Below the text',
												'designorbital-starter-blocks'
											),
										},
									] }
									onChange={ set( 'backToTopIconPosition' ) }
								/>
								{ range(
									'backToTopGap',
									__(
										'Space between icon and text (px)',
										'designorbital-starter-blocks'
									),
									0,
									48
								) }
							</>
						) }
						{ hasIcon && (
							<>
								<SelectControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									label={ __(
										'Icon',
										'designorbital-starter-blocks'
									) }
									value={ icon }
									options={ [
										{
											value: 'arrow-up',
											label: __(
												'Arrow',
												'designorbital-starter-blocks'
											),
										},
										{
											value: 'arrow-line-up',
											label: __(
												'Arrow to line',
												'designorbital-starter-blocks'
											),
										},
										{
											value: 'caret-up',
											label: __(
												'Caret',
												'designorbital-starter-blocks'
											),
										},
										{
											value: 'caret-double-up',
											label: __(
												'Double caret',
												'designorbital-starter-blocks'
											),
										},
									] }
									onChange={ set( 'backToTopIcon' ) }
								/>
								{ addon.IconControls && (
									<addon.IconControls
										attributes={ attributes }
										setAttributes={ setAttributes }
									/>
								) }
								{ range(
									'backToTopIconSize',
									__(
										'Icon size (px)',
										'designorbital-starter-blocks'
									),
									8,
									96
								) }
								{ range(
									'backToTopSize',
									__(
										'Button size (px)',
										'designorbital-starter-blocks'
									),
									24,
									160
								) }
								<BaseControl
									__nextHasNoMarginBottom
									id={ `${ instanceId }-icon-color` }
									label={ __(
										'Icon color',
										'designorbital-starter-blocks'
									) }
								>
									<ColorPalette
										colors={ palette ?? [] }
										value={ iconColor }
										onChange={ ( value ) =>
											setAttributes( {
												backToTopIconColor: value ?? '',
											} )
										}
									/>
								</BaseControl>
							</>
						) }
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Label for screen readers',
								'designorbital-starter-blocks'
							) }
							value={ label }
							onChange={ set( 'backToTopLabel' ) }
						/>
					</div>
				</PanelBody>

				{ addon.Panels && (
					<addon.Panels
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
				) }
			</InspectorControls>

			<div { ...blockProps }>
				{ hasIcon && (
					<span
						className="dosb-back-to-top-media"
						style={
							iconColor
								? { '--dosb-back-to-top-icon-color': iconColor }
								: undefined
						}
					>
						{ addon.renderMedia?.( attributes, svg ) ?? svg }
					</span>
				) }
				{ hasText && (
					<span className="dosb-back-to-top-text" aria-hidden="true">
						{ text }
					</span>
				) }
				<span className="dosb-back-to-top-button" aria-hidden="true" />
			</div>
		</>
	);
}
