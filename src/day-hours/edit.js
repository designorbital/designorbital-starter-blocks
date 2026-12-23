/**
 * WordPress dependencies
 */
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { slotsText } from '../shared/opening-hours/editor-helpers';

/**
 * Editor view: the day's hours, from the Hours Days block around it.
 *
 * @param {Object}                       props               Props.
 * @param {Object}                       props.attributes    Block attributes.
 * @param {(attributes: Object) => void} props.setAttributes Updates attributes.
 * @param {Object}                       props.context       Block context.
 * @return {Element} Block in the editor.
 */
export default function Edit( { attributes, setAttributes, context } ) {
	const closed =
		attributes.closedLabel ||
		__( 'Closed', 'designorbital-starter-blocks' );

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Text', 'designorbital-starter-blocks' ) }
				>
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Text for a closed day',
							'designorbital-starter-blocks'
						) }
						placeholder={ __(
							'Closed',
							'designorbital-starter-blocks'
						) }
						value={ attributes.closedLabel }
						onChange={ ( closedLabel ) =>
							setAttributes( { closedLabel } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...useBlockProps() }>
				{ slotsText( context[ 'dosb/slots' ], closed ) }
			</div>
		</>
	);
}
