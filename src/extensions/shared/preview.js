/**
 * A preview in the editor that is never saved: the panel switches it, the
 * canvas shows it. One block at a time.
 */

/**
 * WordPress dependencies
 */
import { useSyncExternalStore } from '@wordpress/element';

/**
 * Creates the preview of one extension.
 *
 * @return {Object} `setPreview( clientId, on )` and `usePreview( clientId )`.
 */
export function createPreview() {
	let previewing = null;
	const listeners = new Set();

	const subscribe = ( listener ) => {
		listeners.add( listener );

		return () => listeners.delete( listener );
	};

	return {
		setPreview( clientId, on ) {
			if ( on ) {
				previewing = clientId;
			} else if ( previewing === clientId ) {
				previewing = null;
			}

			listeners.forEach( ( listener ) => listener() );
		},
		usePreview: ( clientId ) =>
			useSyncExternalStore( subscribe, () => previewing === clientId ),
	};
}
