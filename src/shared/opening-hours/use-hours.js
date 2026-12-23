/**
 * WordPress dependencies
 */
import { store as coreStore, useEntityProp } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';

/**
 * Reads the site's opening hours, and changes them when the user may.
 *
 * Works like core's Site Title block: users who may change site settings edit
 * the `dooh_hours` setting, which is saved with the post or template like any
 * site change; everyone else sees the hours given by PHP, read-only.
 *
 * @return {{hours: Object, setHours: ?(hours: Object) => void}} Hours by day key, and the
 *                                                    setter or null.
 */
export default function useHours() {
	const canEdit = useSelect(
		( select ) =>
			select( coreStore ).canUser( 'update', {
				kind: 'root',
				name: 'site',
			} ),
		[]
	);
	// The site record needs `manage_options`; the base record never fails.
	const [ saved, setSaved ] = useEntityProp(
		'root',
		canEdit ? 'site' : '__unstableBase',
		'dooh_hours'
	);

	return {
		hours: ( canEdit && saved ) || window.dosbHours?.hours || {},
		setHours: canEdit ? setSaved : null,
	};
}

/**
 * Returns the hours a block shows: its own, or the site's.
 *
 * Mirrors dosb_get_block_hours() in includes/opening-hours/hours.php.
 *
 * @param {Object} settings             Settings.
 * @param {string} settings.hoursSource `site` or `block`.
 * @param {Object} settings.ownHours    The block's own hours by day key.
 * @return {Object} Hours by day key.
 */
export function useBlockHours( { hoursSource, ownHours } ) {
	const { hours } = useHours();

	return hoursSource === 'block' && ownHours ? ownHours : hours;
}

/**
 * Returns the hours settings of the Opening Hours block around a block.
 *
 * @param {Object} context Block context.
 * @return {{hoursSource: string, ownHours: Object}} Settings.
 */
export const getHoursContext = ( context ) => ( {
	hoursSource: context[ 'dosb/hoursSource' ],
	ownHours: context[ 'dosb/ownHours' ],
} );
