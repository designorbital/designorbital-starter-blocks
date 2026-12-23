/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RadioControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import * as addon from '@dosb/addons/opening-hours/hours-panel';
import HoursEditor from './hours-editor';
import useHours from './use-hours';

/**
 * Which hours the block shows: the site's, or its own for another shop.
 *
 * The site's hours change every block that uses them, so they sit in their own
 * group, apart from the block's own settings. Shown on the Opening Hours
 * block, and on an Open Status block that stands alone.
 *
 * @param {Object}                       props               Props.
 * @param {Object}                       props.attributes    Block attributes.
 * @param {(attributes: Object) => void} props.setAttributes Updates attributes.
 * @param {boolean}                      props.initialOpen   Whether the groups start open.
 * @return {Element} Panels.
 */
export default function HoursPanel( {
	attributes,
	setAttributes,
	initialOpen = true,
} ) {
	const { hours, setHours } = useHours();
	const { hoursSource, ownHours } = attributes;
	const isOwn = hoursSource === 'block';

	return (
		<InspectorControls>
			<PanelBody
				title={ __( 'Hours', 'designorbital-starter-blocks' ) }
				initialOpen={ initialOpen }
			>
				<RadioControl
					label={ __(
						'Hours to show',
						'designorbital-starter-blocks'
					) }
					selected={ isOwn ? 'block' : 'site' }
					options={ [
						{
							value: 'site',
							label: __(
								'Site-wide hours',
								'designorbital-starter-blocks'
							),
						},
						{
							value: 'block',
							label: __(
								'Only this block',
								'designorbital-starter-blocks'
							),
							description: __(
								'For a second shop with other hours.',
								'designorbital-starter-blocks'
							),
						},
					] }
					onChange={ ( value ) =>
						setAttributes( {
							hoursSource: value,
							// Starts from the site's hours; kept when switching back.
							ownHours:
								value === 'block'
									? ( ownHours ?? hours )
									: ownHours,
						} )
					}
				/>
				{ isOwn && (
					<div className="dosb-hours-panel__section">
						<HoursEditor
							hours={ ownHours }
							onChange={ ( value ) =>
								setAttributes( { ownHours: value } )
							}
						/>
						{ addon.OwnHoursNote && <addon.OwnHoursNote /> }
					</div>
				) }
			</PanelBody>
			{ ! isOwn && (
				<PanelBody
					title={ __(
						'Site-wide hours',
						'designorbital-starter-blocks'
					) }
					initialOpen={ initialOpen }
				>
					<p className="dosb-hours-editor__note">
						{ __(
							'Changes here apply to every block that shows the site-wide hours. They are saved with this page.',
							'designorbital-starter-blocks'
						) }
					</p>
					<HoursEditor hours={ hours } onChange={ setHours } />
					{ addon.Section && <addon.Section /> }
				</PanelBody>
			) }
		</InspectorControls>
	);
}
