/**
 * Entrance Animation: a block fades, slides or zooms in once, when it comes
 * into view. The classes on the front end are added in
 * includes/extensions/entrance-animation.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	RangeControl,
	SelectControl,
} from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useEffect, useRef } from '@wordpress/element';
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
import * as addon from '@dosb/addons/extensions/entrance-animation/editor';

const { setPreview, usePreview } = createPreview();

const DEFAULT_DURATION = 800;

// Must match dosb_entrance_animation_blocks() in entrance-animation.php.
const BLOCKS = [
	'core/group',
	'core/columns',
	'core/column',
	'core/cover',
	'core/image',
	'core/post-featured-image',
	'core/heading',
	'core/paragraph',
	'core/buttons',
	'core/media-text',
	...( addon.BLOCKS ?? [] ),
];

// Saved in blocks: never rename one. Must match entrance-animation.php.
const EFFECTS = [
	{ value: 'fade', label: __( 'Fade', 'designorbital-starter-blocks' ) },
	{
		value: 'fade-up',
		label: __( 'Fade Up', 'designorbital-starter-blocks' ),
	},
	{
		value: 'fade-down',
		label: __( 'Fade Down', 'designorbital-starter-blocks' ),
	},
	{
		value: 'fade-left',
		label: __( 'Fade Left', 'designorbital-starter-blocks' ),
	},
	{
		value: 'fade-right',
		label: __( 'Fade Right', 'designorbital-starter-blocks' ),
	},
	{
		value: 'zoom-in',
		label: __( 'Zoom In', 'designorbital-starter-blocks' ),
	},
];

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/entrance-animation/attribute',
	( settings, name ) =>
		BLOCKS.includes( name )
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbEntranceAnimation: { type: 'object' },
					},
				}
			: settings
);

function EntrancePanel( { clientId, name, value, onChange } ) {
	const timer = useRef();

	useEffect(
		() => () => {
			clearTimeout( timer.current );
			setPreview( clientId, false );
		},
		[ clientId ]
	);

	// Only what differs from the default is saved.
	const update = ( changes ) =>
		onChange(
			Object.fromEntries(
				Object.entries( { ...value, ...changes } ).filter(
					( [ , setting ] ) => setting !== undefined
				)
			)
		);

	// Off and on again, so it also plays a second time.
	const play = () => {
		clearTimeout( timer.current );
		setPreview( clientId, false );
		timer.current = setTimeout( () => setPreview( clientId, true ), 50 );
	};

	return (
		<PanelBody
			title={ __(
				'Entrance Animation (DesignOrbital)',
				'designorbital-starter-blocks'
			) }
			initialOpen={ false }
		>
			<div className="dosb-entrance-controls">
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Effect', 'designorbital-starter-blocks' ) }
					help={ __(
						'Plays when the block comes into view. Visitors who prefer reduced motion see the block without it.',
						'designorbital-starter-blocks'
					) }
					value={ value?.type ?? '' }
					options={ [
						{
							value: '',
							label: __( 'None', 'designorbital-starter-blocks' ),
						},
						...EFFECTS,
						...( addon.getEffects?.( name ) ?? [] ),
					] }
					onChange={ ( type ) =>
						type ? update( { type } ) : onChange( undefined )
					}
				/>
				{ value?.type && (
					<>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Duration (milliseconds)',
								'designorbital-starter-blocks'
							) }
							min={ 100 }
							max={ 3000 }
							step={ 50 }
							allowReset
							resetFallbackValue={ DEFAULT_DURATION }
							value={ value.duration ?? DEFAULT_DURATION }
							onChange={ ( duration ) =>
								update( {
									duration:
										duration === DEFAULT_DURATION
											? undefined
											: duration,
								} )
							}
						/>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Delay (milliseconds)',
								'designorbital-starter-blocks'
							) }
							min={ 0 }
							max={ 3000 }
							step={ 50 }
							allowReset
							resetFallbackValue={ 0 }
							value={ value.delay ?? 0 }
							onChange={ ( delay ) =>
								update( { delay: delay || undefined } )
							}
						/>
						{ addon.Controls && (
							<addon.Controls
								name={ name }
								value={ value }
								update={ update }
							/>
						) }
						<div>
							<Button
								__next40pxDefaultSize
								variant="secondary"
								onClick={ play }
							>
								{ __(
									'Play preview',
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
			{ props.isSelected &&
				BLOCKS.includes( props.name ) &&
				! addon.isUnavailable?.( props ) && (
					<InspectorControls>
						<EntrancePanel
							clientId={ props.clientId }
							name={ props.name }
							value={ props.attributes.dosbEntranceAnimation }
							onChange={ ( dosbEntranceAnimation ) =>
								props.setAttributes( { dosbEntranceAnimation } )
							}
						/>
					</InspectorControls>
				) }
		</>
	),
	'withEntranceAnimationControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/entrance-animation/controls',
	withControls
);

// Used for every supported block, with or without an effect: changing the
// component around a block would draw it anew and close the open panel.
function EntranceBlock( { BlockListBlock, ...props } ) {
	const isPlaying = usePreview( props.clientId );
	const value = props.attributes.dosbEntranceAnimation;

	if ( ! isPlaying || ! value?.type ) {
		return <BlockListBlock { ...props } />;
	}

	return (
		<BlockListBlock
			{ ...props }
			className={ clsx(
				props.className,
				addon.getClasses?.( value, props.name ) ?? [
					'dosb-entrance',
					`dosb-entrance--${ value.type }`,
				]
			) }
			wrapperProps={ {
				...props.wrapperProps,
				style: {
					...props.wrapperProps?.style,
					...( value.duration && {
						'--dosb-entrance-duration': `${ value.duration }ms`,
					} ),
					...( value.delay && {
						'--dosb-entrance-delay': `${ value.delay }ms`,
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
			<EntranceBlock { ...props } BlockListBlock={ BlockListBlock } />
		) : (
			<BlockListBlock { ...props } />
		),
	'withEntranceAnimationPreview'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/entrance-animation/preview',
	withPreview
);
