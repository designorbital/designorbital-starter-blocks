/**
 * Image Scroll: shows the top of a tall image, such as a full-page screenshot,
 * and scrolls to its bottom on hover. The front end is built in
 * includes/extensions/image-scroll.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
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
import * as addon from '@dosb/addons/extensions/image-scroll/editor';

const BLOCK = 'core/image';

// Seconds the image takes to move by one frame height. Must match
// DOSB_IMAGE_SCROLL_SECONDS.
const SECONDS_PER_FRAME = 1.5;

const { setPreview, usePreview } = createPreview();

// Must match dosb_image_scroll_ratio().
const toRatio = ( value ) => {
	const parts =
		typeof value === 'string' &&
		value.match( /^\s*(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?)\s*)?$/ );

	if ( ! parts ) {
		return 0;
	}

	const height = parts[ 2 ] ? parseFloat( parts[ 2 ] ) : 1;

	return height > 0 ? parseFloat( parts[ 1 ] ) / height : 0;
};

// Must match dosb_image_scroll_duration().
const getDuration = ( imageRatio, frameRatio, seconds ) => {
	const frames = imageRatio > 0 ? frameRatio / imageRatio - 1 : 3;

	return Math.round( Math.max( 1, frames * seconds ) * 100 ) / 100;
};

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/image-scroll/attribute',
	( settings, name ) =>
		name === BLOCK
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbImageScroll: { type: 'object' },
					},
				}
			: settings
);

function ScrollPanel( { clientId, value, onChange } ) {
	const previewing = usePreview( clientId );

	// Only what differs from the default is saved.
	const update = ( changes ) =>
		onChange(
			Object.fromEntries(
				Object.entries( { ...value, ...changes } ).filter(
					( [ , setting ] ) => setting !== undefined
				)
			)
		);

	// The preview ends when the panel closes or the block is deselected.
	useEffect( () => () => setPreview( clientId, false ), [ clientId ] );

	return (
		<PanelBody
			title={ __(
				'Image Scroll (DesignOrbital)',
				'designorbital-starter-blocks'
			) }
			initialOpen={ false }
		>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __(
					'Scroll on hover',
					'designorbital-starter-blocks'
				) }
				help={ __(
					'Shows the top of a tall image, such as a full-page screenshot, and scrolls to its bottom on hover. The frame is the Aspect ratio in the Settings panel, or 4:3. On touch screens visitors scroll the frame themselves.',
					'designorbital-starter-blocks'
				) }
				checked={ !! value?.enabled }
				onChange={ ( enabled ) => {
					if ( ! enabled ) {
						setPreview( clientId, false );
					}

					onChange( enabled ? { enabled: true } : undefined );
				} }
			/>
			{ value?.enabled && (
				<>
					{ addon.Controls && (
						<addon.Controls value={ value } update={ update } />
					) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Preview scroll',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Hover over the image in the editor to see it scroll. Not saved.',
							'designorbital-starter-blocks'
						) }
						checked={ previewing }
						onChange={ ( on ) => setPreview( clientId, on ) }
					/>
				</>
			) }
		</PanelBody>
	);
}

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => (
		<>
			<BlockEdit { ...props } />
			{ props.isSelected && props.name === BLOCK && (
				<InspectorControls>
					<ScrollPanel
						clientId={ props.clientId }
						value={ props.attributes.dosbImageScroll }
						onChange={ ( dosbImageScroll ) =>
							props.setAttributes( { dosbImageScroll } )
						}
					/>
				</InspectorControls>
			) }
		</>
	),
	'withImageScrollControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/image-scroll/controls',
	withControls
);

// Used for every Image, scrolling or not: changing the component around a
// block would draw it anew and close the open panel.
function ScrollingBlock( { BlockListBlock, ...props } ) {
	const { attributes, clientId } = props;
	const value = attributes.dosbImageScroll;
	const previewing = usePreview( clientId );
	const id = value?.enabled ? attributes.id : undefined;
	const size = useSelect(
		( select ) =>
			id
				? select( coreStore ).getEntityRecord(
						'postType',
						'attachment',
						id,
						{ context: 'view' }
					)?.media_details
				: undefined,
		[ id ]
	);

	if ( ! value?.enabled ) {
		return <BlockListBlock { ...props } />;
	}

	const own =
		toRatio( attributes.aspectRatio ) ||
		toRatio( attributes.dosbAspectRatio?.base );
	const frame = own || 4 / 3;
	const image = size?.width && size?.height ? size.width / size.height : 0;
	const seconds = addon.getSeconds?.( value ) ?? SECONDS_PER_FRAME;

	return (
		<BlockListBlock
			{ ...props }
			className={ clsx(
				props.className,
				'dosb-image-scroll',
				! own &&
					! attributes.dosbAspectRatio &&
					'dosb-image-scroll--frame',
				addon.getClasses?.( value ),
				previewing && 'is-previewing-scroll'
			) }
			wrapperProps={ {
				...props.wrapperProps,
				style: {
					...props.wrapperProps?.style,
					'--dosb-image-scroll-frame':
						Math.round( frame * 1e4 ) / 1e4,
					'--dosb-image-scroll-duration': `${ getDuration(
						image,
						frame,
						seconds
					) }s`,
					// Must match dosb_image_scroll_render().
					...( image > 0 && {
						'--dosb-image-scroll-image':
							Math.round( image * 1e6 ) / 1e6,
					} ),
				},
			} }
		/>
	);
}

const withScroll = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) =>
		props.name === BLOCK ? (
			<ScrollingBlock { ...props } BlockListBlock={ BlockListBlock } />
		) : (
			<BlockListBlock { ...props } />
		),
	'withImageScrollPreview'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/image-scroll/preview',
	withScroll
);
