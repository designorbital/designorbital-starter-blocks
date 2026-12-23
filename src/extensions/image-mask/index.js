/**
 * Image Mask: shows an Image or Featured Image in a shape, such as an arch. The
 * shapes and the front end are in includes/extensions/image-mask.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import {
	AlignmentMatrixControl,
	BaseControl,
	Button,
	PanelBody,
	SelectControl,
} from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import './editor.scss';
import './style.scss';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/extensions/image-mask/editor';

const BLOCKS = [ 'core/image', 'core/post-featured-image' ];
const SHAPES = window.dosbImageMaskShapes ?? [];
const DEFAULT_POSITION = 'center center';

// Other shapes, when an add-on has any.
const useOtherShapeUrl = addon.useShapeUrl ?? ( () => undefined );

// Must match dosb_image_mask_url().
const getShapeUrl = ( slug ) => {
	const shape = SHAPES.find( ( item ) => item.slug === slug );

	return (
		shape &&
		`data:image/svg+xml,${ encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" width="${ shape.width }" height="${ shape.height }" viewBox="0 0 ${ shape.width } ${ shape.height }" preserveAspectRatio="none"><path d="${ shape.path }"/></svg>`
		) }`
	);
};

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/image-mask/attribute',
	( settings, name ) =>
		BLOCKS.includes( name )
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbImageMask: { type: 'object' },
					},
				}
			: settings
);

function MaskPanel( { value, onChange } ) {
	// Only what differs from the default is saved.
	const update = ( changes ) =>
		onChange(
			Object.fromEntries(
				Object.entries( { ...value, ...changes } ).filter(
					( [ , setting ] ) => setting !== undefined
				)
			)
		);

	// Keeps the size and position, not what belongs to another kind of shape.
	const choose = ( shape ) =>
		onChange( {
			shape,
			...( value?.fit && { fit: value.fit } ),
			...( value?.position && { position: value.position } ),
		} );

	return (
		<PanelBody
			title={ __(
				'Image Mask (DesignOrbital)',
				'designorbital-starter-blocks'
			) }
			initialOpen={ false }
		>
			<div className="dosb-image-mask-controls">
				<div
					className="dosb-image-mask-shapes"
					role="group"
					aria-label={ __( 'Shape', 'designorbital-starter-blocks' ) }
				>
					{ SHAPES.map( ( { slug, label, width, height, path } ) => (
						<Button
							key={ slug }
							label={ label }
							isPressed={ value?.shape === slug }
							onClick={ () => choose( slug ) }
						>
							<svg
								viewBox={ `0 0 ${ width } ${ height }` }
								fill="currentColor"
								aria-hidden="true"
								focusable="false"
							>
								<path d={ path } />
							</svg>
						</Button>
					) ) }
				</div>
				{ addon.ShapeControl && (
					<addon.ShapeControl value={ value } update={ update } />
				) }
				{ value?.shape && (
					<>
						<SelectControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Size',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'An aspect ratio close to the shape shows more of the image. The image’s border and shadow are cut off by the shape.',
								'designorbital-starter-blocks'
							) }
							value={ value.fit ?? '' }
							options={ [
								{
									value: '',
									label: __(
										'Keep the shape’s proportions',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'stretch',
									label: __(
										'Stretch to the image',
										'designorbital-starter-blocks'
									),
								},
							] }
							onChange={ ( fit ) =>
								update( { fit: fit || undefined } )
							}
						/>
						{ value.fit !== 'stretch' && (
							<BaseControl __nextHasNoMarginBottom>
								<BaseControl.VisualLabel>
									{ __(
										'Position',
										'designorbital-starter-blocks'
									) }
								</BaseControl.VisualLabel>
								<AlignmentMatrixControl
									label={ __(
										'Position',
										'designorbital-starter-blocks'
									) }
									value={ value.position ?? DEFAULT_POSITION }
									onChange={ ( position ) =>
										update( {
											position:
												position === DEFAULT_POSITION
													? undefined
													: position,
										} )
									}
								/>
							</BaseControl>
						) }
						<div>
							<Button
								__next40pxDefaultSize
								variant="tertiary"
								isDestructive
								onClick={ () => onChange( undefined ) }
							>
								{ __(
									'Remove mask',
									'designorbital-starter-blocks'
								) }
							</Button>
						</div>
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
			{ props.isSelected && BLOCKS.includes( props.name ) && (
				<InspectorControls>
					<MaskPanel
						value={ props.attributes.dosbImageMask }
						onChange={ ( dosbImageMask ) =>
							props.setAttributes( { dosbImageMask } )
						}
					/>
				</InspectorControls>
			) }
		</>
	),
	'withImageMaskControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/image-mask/controls',
	withControls
);

// Used for every supported block, with or without a shape: changing the
// component around a block would draw it anew and close the open panel.
function MaskedBlock( { BlockListBlock, ...props } ) {
	const value = props.attributes.dosbImageMask;
	const otherUrl = useOtherShapeUrl( value );
	const url = getShapeUrl( value?.shape ) ?? otherUrl;

	if ( ! url ) {
		return <BlockListBlock { ...props } />;
	}

	return (
		<BlockListBlock
			{ ...props }
			className={ clsx( props.className, 'dosb-image-mask' ) }
			wrapperProps={ {
				...props.wrapperProps,
				style: {
					...props.wrapperProps?.style,
					'--dosb-image-mask': `url("${ url }")`,
					'--dosb-image-mask-size':
						value.fit === 'stretch' ? '100% 100%' : undefined,
					'--dosb-image-mask-position':
						value.fit === 'stretch' ? undefined : value.position,
				},
			} }
		/>
	);
}

const withMask = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) =>
		BLOCKS.includes( props.name ) ? (
			<MaskedBlock { ...props } BlockListBlock={ BlockListBlock } />
		) : (
			<BlockListBlock { ...props } />
		),
	'withImageMaskPreview'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/image-mask/preview',
	withMask
);
