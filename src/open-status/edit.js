/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- core's own colour settings; there is no stable one.
	__experimentalColorGradientSettingsDropdown as ColorGradientSettingsDropdown,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- needed by the control above.
	__experimentalUseMultipleOriginColorsAndGradients as useMultipleOriginColorsAndGradients,
	store as blockEditorStore,
	useBlockProps,
	useSettings,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import * as addon from '@dosb/addons/open-status/editor';
import { toCssColor, toPickedColor, toSavedColor } from '../shared/color-value';
import HoursPanel from '../shared/opening-hours/hours-panel';
import {
	getHoursContext,
	useBlockHours,
} from '../shared/opening-hours/use-hours';
import { computeStatus } from '../shared/opening-hours/status';
import {
	editorStatusContext,
	useNow,
} from '../shared/opening-hours/editor-helpers';

// Other code can add data that its own status rules need.
const useStatusContext = addon.useStatusContext ?? ( ( context ) => context );

// Colour settings: attribute name, and the custom property the styles read.
// Must match dosb_get_status_style() in includes/opening-hours/status.php.
const COLORS = {
	openColor: {
		property: '--dosb-hours-open',
		label: __( 'Open', 'designorbital-starter-blocks' ),
	},
	closedColor: {
		property: '--dosb-hours-closed',
		label: __( 'Closed', 'designorbital-starter-blocks' ),
	},
};

/**
 * Editor view: the status right now, as visitors see it.
 *
 * @param {Object}                       props               Props.
 * @param {string}                       props.clientId      Block client ID.
 * @param {Object}                       props.attributes    Block attributes.
 * @param {Object}                       props.context       Block context.
 * @param {(attributes: Object) => void} props.setAttributes Updates attributes.
 * @return {Element} Block in the editor.
 */
export default function Edit( {
	clientId,
	attributes,
	setAttributes,
	context,
} ) {
	// Inside an Opening Hours block, that block decides the hours.
	const standsAlone = useSelect(
		( select ) =>
			! select( blockEditorStore ).getBlockParentsByBlockName(
				clientId,
				'designorbital-starter-blocks/opening-hours'
			).length,
		[ clientId ]
	);
	const hours = useBlockHours(
		standsAlone ? attributes : getHoursContext( context )
	);
	const now = useNow();
	const statusContext = useStatusContext(
		editorStatusContext( hours, attributes )
	);
	// Only in the editor, never saved: shows the other status too.
	const [ preview, setPreview ] = useState( 'now' );
	const result =
		preview === 'now'
			? computeStatus( statusContext, now )
			: {
					isOpen: preview === 'open',
					label: statusContext.labels[ preview ],
					state: preview,
				};
	const { marker } = attributes;
	const colors = { ...COLORS, ...addon.COLORS };
	const [ palette = [] ] = useSettings( 'color.palette' );
	const colorSettings = useMultipleOriginColorsAndGradients();
	const usesColors =
		marker !== 'none' ||
		/(^|\s)is-style-banner(\s|$)/.test( attributes.className ?? '' );
	const blockProps = useBlockProps( {
		className: result.isOpen ? 'is-open' : 'is-closed',
		'data-state': result.state,
		style: Object.fromEntries(
			Object.entries( colors ).map( ( [ name, { property } ] ) => [
				property,
				toCssColor( attributes[ name ] ),
			] )
		),
	} );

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
							'When open',
							'designorbital-starter-blocks'
						) }
						placeholder={ __(
							'Open now',
							'designorbital-starter-blocks'
						) }
						value={ attributes.openLabel }
						onChange={ ( openLabel ) =>
							setAttributes( { openLabel } )
						}
					/>
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'When closed',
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
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show when it changes',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Such as “closes at 5:00 pm” or “opens tomorrow at 9:00 am”.',
							'designorbital-starter-blocks'
						) }
						checked={ attributes.showDetail }
						onChange={ ( showDetail ) =>
							setAttributes( { showDetail } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<InspectorControls>
				<PanelBody
					title={ __( 'Marker', 'designorbital-starter-blocks' ) }
				>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Before the text',
							'designorbital-starter-blocks'
						) }
						help={
							usesColors
								? __(
										'Pick its colors in the Styles tab, under Color.',
										'designorbital-starter-blocks'
									)
								: undefined
						}
						value={ marker }
						options={ [
							{
								value: 'none',
								label: __(
									'None',
									'designorbital-starter-blocks'
								),
							},
							{
								value: 'dot',
								label: __(
									'Dot',
									'designorbital-starter-blocks'
								),
							},
							...( addon.getMarkers?.() ?? [] ),
						] }
						onChange={ ( value ) =>
							setAttributes( { marker: value } )
						}
					/>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Preview',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Only in the editor. Your site always shows the real status.',
							'designorbital-starter-blocks'
						) }
						value={ preview }
						options={ [
							{
								value: 'now',
								label: __(
									'The status now',
									'designorbital-starter-blocks'
								),
							},
							{
								value: 'open',
								label: __(
									'Open',
									'designorbital-starter-blocks'
								),
							},
							{
								value: 'closed',
								label: __(
									'Closed',
									'designorbital-starter-blocks'
								),
							},
						] }
						onChange={ setPreview }
					/>
				</PanelBody>
			</InspectorControls>
			{ usesColors && (
				<InspectorControls group="color">
					<ColorGradientSettingsDropdown
						__experimentalIsRenderedInSidebar
						settings={ Object.entries( colors ).map(
							( [ name, { label } ] ) => ( {
								colorValue: toPickedColor(
									attributes[ name ],
									palette
								),
								label,
								onColorChange: ( color ) =>
									setAttributes( {
										[ name ]: toSavedColor(
											color,
											palette
										),
									} ),
								resetAllFilter: () => ( {
									[ name ]: undefined,
								} ),
								clearable: true,
							} )
						) }
						panelId={ clientId }
						{ ...colorSettings }
						gradients={ [] }
						disableCustomGradients
					/>
				</InspectorControls>
			) }
			{ standsAlone && (
				<HoursPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					initialOpen={ false }
				/>
			) }
			<p { ...blockProps }>
				<span className="dosb-hours-open-status__text">
					<span className="dosb-hours-open-status__label">
						{ marker === 'dot' && (
							<span
								className="dosb-hours-open-status__marker is-dot"
								aria-hidden="true"
							/>
						) }
						{ addon.renderMarker?.( marker ) }
						<span>{ result.label }</span>
					</span>
					{ result.detail && (
						<span className="dosb-hours-open-status__detail">
							{ result.detail }
						</span>
					) }
				</span>
			</p>
		</>
	);
}
