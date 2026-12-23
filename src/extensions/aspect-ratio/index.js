/**
 * Responsive Aspect Ratio: an aspect ratio per screen size.
 * The front-end output is added in includes/extensions/aspect-ratio.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useState } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import ScreenSizePicker from '../shared/screen-size-picker';
import { getInheritedValue, setSizeValue } from '../shared/screen-sizes';
import './editor.scss';

const { blocks: BLOCKS, ratios: RATIOS } = window.dosbAspectRatio;
const ATTRIBUTE = 'dosbAspectRatio';

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/aspect-ratio/attribute',
	( settings, name ) =>
		BLOCKS.includes( name )
			? {
					...settings,
					attributes: {
						...settings.attributes,
						[ ATTRIBUTE ]: { type: 'object' },
					},
				}
			: settings
);

function Panel( { attributes, setAttributes } ) {
	const [ size, setSize ] = useState( 'base' );
	const saved = attributes[ ATTRIBUTE ];
	const options = [
		{
			value: 'auto',
			label: __( 'Original', 'designorbital-starter-blocks' ),
		},
		...RATIOS,
	];

	const inherited = getInheritedValue( saved, size );
	const inheritedLabel = inherited
		? ( options.find( ( option ) => option.value === inherited )?.label ??
			inherited )
		: undefined;

	return (
		<InspectorControls>
			<PanelBody
				title={ __(
					'Responsive Aspect Ratio (DesignOrbital)',
					'designorbital-starter-blocks'
				) }
				initialOpen={ false }
			>
				<div className="dosb-aspect-ratio-controls">
					<ScreenSizePicker
						value={ size }
						onChange={ setSize }
						filled={ Object.keys( saved ?? {} ) }
					/>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Aspect ratio',
							'designorbital-starter-blocks'
						) }
						value={ saved?.[ size ] ?? '' }
						options={ [
							{
								value: '',
								label: inheritedLabel
									? sprintf(
											/* translators: %s: value from a smaller screen size. */
											__(
												'Inherit (%s)',
												'designorbital-starter-blocks'
											),
											inheritedLabel
										)
									: __(
											'Default (follows WordPress)',
											'designorbital-starter-blocks'
										),
							},
							...options,
						] }
						onChange={ ( value ) =>
							setAttributes( {
								[ ATTRIBUTE ]: setSizeValue(
									saved,
									size,
									value
								),
							} )
						}
					/>
				</div>
			</PanelBody>
		</InspectorControls>
	);
}

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( ! BLOCKS.includes( props.name ) ) {
			return <BlockEdit { ...props } />;
		}

		return (
			<>
				<BlockEdit { ...props } />
				{ props.isSelected && <Panel { ...props } /> }
			</>
		);
	},
	'withAspectRatioControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/aspect-ratio/controls',
	withControls
);

const withEditorOutput = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		const saved = props.attributes[ ATTRIBUTE ];

		if ( ! BLOCKS.includes( props.name ) || ! saved ) {
			return <BlockListBlock { ...props } />;
		}

		const sizes = Object.keys( saved );

		return (
			<BlockListBlock
				{ ...props }
				className={ clsx(
					props.className,
					sizes.map( ( size ) => `dosb-ratio-${ size }` )
				) }
				wrapperProps={ {
					...props.wrapperProps,
					style: {
						...props.wrapperProps?.style,
						...Object.fromEntries(
							sizes.map( ( size ) => [
								`--dosb-ratio-${ size }`,
								saved[ size ],
							] )
						),
					},
				} }
			/>
		);
	},
	'withAspectRatioEditorOutput'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/aspect-ratio/editor-output',
	withEditorOutput
);
