/**
 * Settings → Opening Hours: the hours form with a Save button.
 */

/**
 * WordPress dependencies
 */
import { Button, Card, CardBody, Notice } from '@wordpress/components';
import { store as coreStore, useEntityProp } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { createRoot, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import * as addon from '@dosb/addons/opening-hours/settings';
import HoursEditor from '../shared/opening-hours/hours-editor';
import './admin.scss';

/**
 * The settings page.
 *
 * @return {Element} Page content.
 */
function SettingsPage() {
	const [ hours, setHours ] = useEntityProp( 'root', 'site', 'dooh_hours' );
	const { hasEdits, isSaving } = useSelect(
		( select ) => ( {
			hasEdits: select( coreStore ).hasEditsForEntityRecord(
				'root',
				'site'
			),
			isSaving: select( coreStore ).isSavingEntityRecord(
				'root',
				'site'
			),
		} ),
		[]
	);
	const { saveEditedEntityRecord } = useDispatch( coreStore );
	const [ notice, setNotice ] = useState( null );

	const save = async () => {
		setNotice( null );
		const saved = await saveEditedEntityRecord( 'root', 'site' );
		setNotice(
			saved
				? {
						status: 'success',
						text: __(
							'Opening hours saved.',
							'designorbital-starter-blocks'
						),
					}
				: {
						status: 'error',
						text: __(
							'The opening hours could not be saved. Please try again.',
							'designorbital-starter-blocks'
						),
					}
		);
	};

	if ( ! hours ) {
		return null;
	}

	return (
		<Card className="dosb-hours-settings">
			<CardBody>
				<p>
					{ __(
						'Every Opening Hours block on the site shows these hours. You can also change them in the block editor, in the sidebar of any Opening Hours block.',
						'designorbital-starter-blocks'
					) }
				</p>
				{ notice && (
					<Notice
						status={ notice.status }
						onRemove={ () => setNotice( null ) }
					>
						{ notice.text }
					</Notice>
				) }
				<HoursEditor hours={ hours } onChange={ setHours } />
				{ addon.SettingsPanel && <addon.SettingsPanel /> }
				<Button
					__next40pxDefaultSize
					variant="primary"
					className="dosb-hours-settings__save"
					onClick={ save }
					disabled={ ! hasEdits || isSaving }
					isBusy={ isSaving }
				>
					{ __( 'Save Changes', 'designorbital-starter-blocks' ) }
				</Button>
			</CardBody>
		</Card>
	);
}

const container = document.getElementById( 'dosb-hours-settings' );

if ( container ) {
	createRoot( container ).render( <SettingsPage /> );
}
