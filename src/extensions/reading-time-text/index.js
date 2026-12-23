/**
 * Reading Time Text: write your own text on the Time to Read block, such as
 * "3 min read". The text is shown on the site, by
 * includes/extensions/reading-time-text.php; the editor keeps showing the
 * block's default text.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

const BLOCK = 'core/post-time-to-read';

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/reading-time-text/attribute',
	( settings, name ) =>
		name === BLOCK
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbReadingText: { type: 'string' },
					},
				}
			: settings
);

const withReadingTimeText = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( props.name !== BLOCK ) {
			return <BlockEdit { ...props } />;
		}

		const { attributes, setAttributes, isSelected } = props;
		const text = attributes.dosbReadingText || '';

		return (
			<>
				<BlockEdit { ...props } />
				{ isSelected && (
					<InspectorControls>
						<PanelBody
							title={ __(
								'Reading Time Text (DesignOrbital)',
								'designorbital-starter-blocks'
							) }
							initialOpen={ text !== '' }
						>
							<TextControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ __(
									'Text',
									'designorbital-starter-blocks'
								) }
								/* translators: Example text shown after the number, as in "3 min read". */
								placeholder={ __(
									'min read',
									'designorbital-starter-blocks'
								) }
								help={ __(
									'Your text goes after the number: "min read" shows "3 min read". To put the number somewhere else, write {time} there: "Reading time: {time} min". Leave empty for the default text. Shows on the site only; the editor keeps the default text.',
									'designorbital-starter-blocks'
								) }
								value={ text }
								onChange={ ( value ) =>
									setAttributes( {
										dosbReadingText:
											value === '' ? undefined : value,
									} )
								}
							/>
						</PanelBody>
					</InspectorControls>
				) }
			</>
		);
	},
	'withReadingTimeText'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/reading-time-text/controls',
	withReadingTimeText
);
