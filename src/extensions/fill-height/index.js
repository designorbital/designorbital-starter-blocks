/**
 * Fill Height: a Query Loop takes the height of the block it sits in, and so
 * do its posts. The class on the front end and the CSS are added in
 * includes/extensions/fill-height.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

const BLOCK = 'core/query';
const ATTRIBUTE = 'dosbFillHeight';

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/fill-height/attribute',
	( settings, name ) =>
		name === BLOCK
			? {
					...settings,
					attributes: {
						...settings.attributes,
						[ ATTRIBUTE ]: { type: 'boolean' },
					},
				}
			: settings
);

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( props.name !== BLOCK ) {
			return <BlockEdit { ...props } />;
		}

		const { attributes, setAttributes } = props;

		return (
			<>
				<BlockEdit { ...props } />
				{ props.isSelected && (
					<InspectorControls>
						<PanelBody
							title={ __(
								'Fill Height (DesignOrbital)',
								'designorbital-starter-blocks'
							) }
							initialOpen={ !! attributes[ ATTRIBUTE ] }
						>
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __(
									'Fill height',
									'designorbital-starter-blocks'
								) }
								help={ __(
									'Stretch to the height of the block it sits in, e.g. a grid column next to taller content; a Cover or Group alone in each post fills it. Where it stands alone, posts keep their own height.',
									'designorbital-starter-blocks'
								) }
								checked={ !! attributes[ ATTRIBUTE ] }
								onChange={ ( checked ) =>
									setAttributes( {
										[ ATTRIBUTE ]: checked || undefined,
									} )
								}
							/>
						</PanelBody>
					</InspectorControls>
				) }
			</>
		);
	},
	'withFillHeightControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/fill-height/controls',
	withControls
);

const withEditorClass = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) =>
		props.name === BLOCK && props.attributes[ ATTRIBUTE ] ? (
			<BlockListBlock
				{ ...props }
				className={ clsx( props.className, 'dosb-fill-height' ) }
			/>
		) : (
			<BlockListBlock { ...props } />
		),
	'withFillHeightEditorClass'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/fill-height/editor-class',
	withEditorClass
);
