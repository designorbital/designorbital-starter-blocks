/**
 * Z-Index: choose which block appears on top when blocks overlap.
 * The inline style on the front end is added in includes/extensions/z-index.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, ToggleControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

const BLOCKS = window.dosbZIndexBlocks;
const NAVIGATION = 'core/navigation';
const DEFAULT_VALUE = 10;
const MAX_VALUE = 9999;

const isOn = ( attributes ) => attributes.dosbZIndex !== undefined;

const toValue = ( input ) => {
	const value = parseInt( input, 10 );

	return Number.isNaN( value )
		? 0
		: Math.min( MAX_VALUE, Math.max( 0, value ) );
};

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/z-index/attribute',
	( settings, name ) =>
		BLOCKS.includes( name )
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbZIndex: { type: 'number' },
					},
				}
			: settings
);

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( ! BLOCKS.includes( props.name ) ) {
			return <BlockEdit { ...props } />;
		}

		const { name, attributes, setAttributes } = props;
		const on = isOn( attributes );

		return (
			<>
				<BlockEdit { ...props } />
				{ props.isSelected && (
					<InspectorControls>
						<PanelBody
							title={ __(
								'Z-Index (DesignOrbital)',
								'designorbital-starter-blocks'
							) }
							initialOpen={ false }
						>
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __(
									'Custom z-index',
									'designorbital-starter-blocks'
								) }
								help={
									on
										? undefined
										: __(
												'Off: the block follows WordPress.',
												'designorbital-starter-blocks'
											)
								}
								checked={ on }
								onChange={ ( checked ) =>
									setAttributes( {
										dosbZIndex: checked
											? DEFAULT_VALUE
											: undefined,
									} )
								}
							/>
							{ on && (
								<TextControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									type="number"
									min={ 0 }
									max={ MAX_VALUE }
									label={ __(
										'Z-index',
										'designorbital-starter-blocks'
									) }
									help={
										name === NAVIGATION
											? __(
													'Inside a sticky header? Set the z-index on the header Group too.',
													'designorbital-starter-blocks'
												)
											: undefined
									}
									value={ attributes.dosbZIndex }
									onChange={ ( input ) =>
										setAttributes( {
											dosbZIndex: toValue( input ),
										} )
									}
								/>
							) }
						</PanelBody>
					</InspectorControls>
				) }
			</>
		);
	},
	'withZIndexControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/z-index/controls',
	withControls
);

const withEditorStyle = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		if ( ! BLOCKS.includes( props.name ) || ! isOn( props.attributes ) ) {
			return <BlockListBlock { ...props } />;
		}

		const { attributes, wrapperProps } = props;
		const position = attributes.style?.position?.type;

		return (
			<BlockListBlock
				{ ...props }
				wrapperProps={ {
					...wrapperProps,
					style: {
						...wrapperProps?.style,
						zIndex: attributes.dosbZIndex,
						...( position === 'sticky' || position === 'fixed'
							? {}
							: { position: 'relative' } ),
					},
				} }
			/>
		);
	},
	'withZIndexEditorStyle'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/z-index/editor-style',
	withEditorStyle
);
