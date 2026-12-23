/**
 * Loop Animation: a block keeps moving, for example a badge that floats. The
 * classes on the front end are added in includes/extensions/loop-animation.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	SelectControl,
	ToggleControl,
} from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import { createPreview } from '../shared/preview';
import './editor.scss';
import './style.scss';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/extensions/loop-animation/editor';

const { setPreview, usePreview } = createPreview();

// Must match dosb_loop_animation_blocks() in loop-animation.php.
const BLOCKS = [ 'core/group', 'core/column', 'core/image', 'core/button' ];

// Saved in blocks: never rename one. Must match loop-animation.php; the
// durations must match the stylesheet.
const EFFECTS = [
	{
		value: 'float',
		label: __( 'Float', 'designorbital-starter-blocks' ),
		duration: 4,
	},
	{
		value: 'pulse',
		label: __( 'Pulse', 'designorbital-starter-blocks' ),
		duration: 4,
	},
	{
		value: 'rotate',
		label: __( 'Rotate', 'designorbital-starter-blocks' ),
		duration: 12,
	},
	...( addon.EFFECTS ?? [] ),
];

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/loop-animation/attribute',
	( settings, name ) =>
		BLOCKS.includes( name )
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbLoopAnimation: { type: 'object' },
					},
				}
			: settings
);

function LoopPanel( { clientId, value, onChange } ) {
	const isPreviewing = usePreview( clientId );
	const effect = EFFECTS.find( ( item ) => item.value === value?.type );

	// The preview ends when another block is selected.
	useEffect( () => () => setPreview( clientId, false ), [ clientId ] );

	// Only what differs from the default is saved.
	const update = ( changes ) =>
		onChange(
			Object.fromEntries(
				Object.entries( { ...value, ...changes } ).filter(
					( [ , setting ] ) => setting !== undefined
				)
			)
		);

	return (
		<PanelBody
			title={ __(
				'Loop Animation (DesignOrbital)',
				'designorbital-starter-blocks'
			) }
			initialOpen={ false }
		>
			<div className="dosb-loop-controls">
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Effect', 'designorbital-starter-blocks' ) }
					help={ __(
						'Repeats all the time, so it suits small things like a badge. Visitors who prefer reduced motion see the block without it.',
						'designorbital-starter-blocks'
					) }
					value={ value?.type ?? '' }
					options={ [
						{
							value: '',
							label: __( 'None', 'designorbital-starter-blocks' ),
						},
						...EFFECTS.map( ( item ) => ( {
							value: item.value,
							label: item.label,
						} ) ),
					] }
					// Each effect has its own pace, so the old one's is not kept.
					onChange={ ( type ) =>
						onChange(
							type
								? {
										type,
										...( value?.delay && {
											delay: value.delay,
										} ),
										...addon.keep?.( value ),
									}
								: undefined
						)
					}
				/>
				{ effect && (
					<>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Duration (seconds)',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'The time of one full round.',
								'designorbital-starter-blocks'
							) }
							min={ 0.5 }
							max={ 30 }
							step={ 0.5 }
							allowReset
							resetFallbackValue={ effect.duration }
							value={ value.duration ?? effect.duration }
							onChange={ ( duration ) =>
								update( {
									duration:
										duration === effect.duration
											? undefined
											: duration,
								} )
							}
						/>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Delay (seconds)',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'Different delays keep blocks from moving in step.',
								'designorbital-starter-blocks'
							) }
							min={ 0 }
							max={ 10 }
							step={ 0.1 }
							allowReset
							resetFallbackValue={ 0 }
							value={ value.delay ?? 0 }
							onChange={ ( delay ) =>
								update( { delay: delay || undefined } )
							}
						/>
						{ addon.Controls && (
							<addon.Controls value={ value } update={ update } />
						) }
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Preview',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'Shows the effect in the editor. Not saved.',
								'designorbital-starter-blocks'
							) }
							checked={ isPreviewing }
							onChange={ ( on ) => setPreview( clientId, on ) }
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
			{ props.isSelected && BLOCKS.includes( props.name ) && (
				<InspectorControls>
					<LoopPanel
						clientId={ props.clientId }
						value={ props.attributes.dosbLoopAnimation }
						onChange={ ( dosbLoopAnimation ) =>
							props.setAttributes( { dosbLoopAnimation } )
						}
					/>
				</InspectorControls>
			) }
		</>
	),
	'withLoopAnimationControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/loop-animation/controls',
	withControls
);

// Used for every supported block, with or without an effect: changing the
// component around a block would draw it anew and close the open panel.
function LoopBlock( { BlockListBlock, ...props } ) {
	const isPreviewing = usePreview( props.clientId );
	const value = props.attributes.dosbLoopAnimation;

	if ( ! isPreviewing || ! value?.type ) {
		return <BlockListBlock { ...props } />;
	}

	return (
		<BlockListBlock
			{ ...props }
			className={ clsx(
				props.className,
				'dosb-loop',
				`dosb-loop--${ value.type }`,
				addon.getClasses?.( value )
			) }
			wrapperProps={ {
				...props.wrapperProps,
				style: {
					...props.wrapperProps?.style,
					...( value.duration && {
						'--dosb-loop-duration': `${ value.duration }s`,
					} ),
					...( value.delay && {
						'--dosb-loop-delay': `${ value.delay }s`,
					} ),
					...addon.getStyle?.( value ),
				},
			} }
		/>
	);
}

const withPreview = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) =>
		BLOCKS.includes( props.name ) ? (
			<LoopBlock { ...props } BlockListBlock={ BlockListBlock } />
		) : (
			<BlockListBlock { ...props } />
		),
	'withLoopAnimationPreview'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/loop-animation/preview',
	withPreview
);
