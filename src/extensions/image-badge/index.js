/**
 * Image Badge: a short text on a corner of an Image, such as "Before". The
 * front end is in includes/extensions/image-badge.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls, useSettings } from '@wordpress/block-editor';
import {
	BaseControl,
	ColorPalette,
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
} from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import {
	toCssColor,
	toPickedColor,
	toSavedColor,
} from '../../shared/color-value';
import './editor.scss';
import './style.scss';

const BLOCK = 'core/image';
const DEFAULT_POSITION = 'top-left';
const DEFAULT_RADIUS = 4;

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/image-badge/attribute',
	( settings, name ) =>
		name === BLOCK
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbImageBadge: { type: 'object' },
					},
				}
			: settings
);

function BadgePanel( { value, onChange } ) {
	const [ palette = [] ] = useSettings( 'color.palette' );

	// Only what differs from the default is saved, and nothing when empty.
	const update = ( changes ) => {
		const next = Object.fromEntries(
			Object.entries( { ...value, ...changes } ).filter(
				( [ , setting ] ) => setting !== undefined && setting !== ''
			)
		);

		onChange( Object.keys( next ).length ? next : undefined );
	};

	const colorControl = ( name, label ) => (
		<BaseControl __nextHasNoMarginBottom>
			<BaseControl.VisualLabel>{ label }</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={ label }
				colors={ palette }
				value={ toPickedColor( value?.[ name ], palette ) }
				onChange={ ( color ) =>
					update( { [ name ]: toSavedColor( color, palette ) } )
				}
			/>
		</BaseControl>
	);

	return (
		<PanelBody
			title={ __(
				'Image Badge (DesignOrbital)',
				'designorbital-starter-blocks'
			) }
			initialOpen={ false }
		>
			<div className="dosb-image-badge-controls">
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Text', 'designorbital-starter-blocks' ) }
					help={ __(
						'A short label on the image, such as “Before” or “New”. Leave it empty for no badge.',
						'designorbital-starter-blocks'
					) }
					value={ value?.text ?? '' }
					onChange={ ( text ) => update( { text } ) }
				/>
				{ value?.text && (
					<>
						<SelectControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Corner',
								'designorbital-starter-blocks'
							) }
							value={ value.position ?? DEFAULT_POSITION }
							options={ [
								{
									value: 'top-left',
									label: __(
										'Top left',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'top-right',
									label: __(
										'Top right',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'bottom-left',
									label: __(
										'Bottom left',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'bottom-right',
									label: __(
										'Bottom right',
										'designorbital-starter-blocks'
									),
								},
							] }
							onChange={ ( position ) =>
								update( {
									position:
										position === DEFAULT_POSITION
											? undefined
											: position,
								} )
							}
						/>
						{ colorControl(
							'background',
							__( 'Background', 'designorbital-starter-blocks' )
						) }
						{ colorControl(
							'color',
							__( 'Text color', 'designorbital-starter-blocks' )
						) }
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Rounded corners',
								'designorbital-starter-blocks'
							) }
							min={ 0 }
							max={ 50 }
							value={ value.radius ?? DEFAULT_RADIUS }
							onChange={ ( radius ) =>
								update( {
									radius:
										radius === DEFAULT_RADIUS
											? undefined
											: radius,
								} )
							}
						/>
					</>
				) }
			</div>
		</PanelBody>
	);
}

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => (
		<>
			<BlockEdit { ...props } />
			{ props.name === BLOCK && props.isSelected && (
				<InspectorControls>
					<BadgePanel
						value={ props.attributes.dosbImageBadge }
						onChange={ ( dosbImageBadge ) =>
							props.setAttributes( { dosbImageBadge } )
						}
					/>
				</InspectorControls>
			) }
		</>
	),
	'withImageBadgeControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/image-badge/controls',
	withControls
);

const withBadge = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		const value =
			props.name === BLOCK ? props.attributes.dosbImageBadge : undefined;

		if ( ! value?.text ) {
			return <BlockListBlock { ...props } />;
		}

		return (
			<BlockListBlock
				{ ...props }
				className={ clsx(
					props.className,
					'dosb-image-badge-preview',
					`is-badge-${ value.position ?? DEFAULT_POSITION }`
				) }
				wrapperProps={ {
					...props.wrapperProps,
					style: {
						...props.wrapperProps?.style,
						// A JSON string is a valid CSS string for this use.
						'--dosb-image-badge-text': JSON.stringify( value.text ),
						'--dosb-image-badge-background': toCssColor(
							value.background
						),
						'--dosb-image-badge-color': toCssColor( value.color ),
						'--dosb-image-badge-radius':
							value.radius === undefined
								? undefined
								: `${ value.radius }px`,
					},
				} }
			/>
		);
	},
	'withImageBadgePreview'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/image-badge/preview',
	withBadge
);
