/**
 * The option on show in the editor, for each Price Switcher. Kept in a small
 * store and never saved: switching options to fill in prices is not an edit.
 */

/**
 * WordPress dependencies
 */
import { store as blockEditorStore } from '@wordpress/block-editor';
import {
	createReduxStore,
	register,
	select as globalSelect,
	useDispatch,
	useSelect,
} from '@wordpress/data';

export const SWITCHER = 'designorbital-starter-blocks/price-switcher';

const STORE = 'designorbital-starter-blocks/price-switcher-preview';

// Each of the three blocks has its own script, and the first one registers it.
if ( ! globalSelect( STORE ) ) {
	register(
		createReduxStore( STORE, {
			reducer: ( state = {}, action ) =>
				action.type === 'SELECT'
					? { ...state, [ action.clientId ]: action.index }
					: state,
			actions: {
				selectOption: ( clientId, index ) => ( {
					type: 'SELECT',
					clientId,
					index,
				} ),
			},
			selectors: {
				getOption: ( state, clientId ) => state[ clientId ],
			},
		} )
	);
}

/**
 * Returns the option on show, and a function to show another one.
 *
 * @param {string} clientId The Price Switcher, or a block inside one.
 * @param {number} fallback Option shown until one is picked.
 * @param {number} count    Number of options.
 * @return {Array} Index and setter.
 */
export default function useSelectedOption( clientId, fallback = 0, count = 1 ) {
	const { switcherId, index } = useSelect(
		( select ) => {
			const { getBlockName, getBlockParentsByBlockName } =
				select( blockEditorStore );
			const id =
				getBlockName( clientId ) === SWITCHER
					? clientId
					: getBlockParentsByBlockName(
							clientId,
							SWITCHER,
							true
						)[ 0 ];

			return {
				switcherId: id,
				index: select( STORE ).getOption( id ),
			};
		},
		[ clientId ]
	);
	const { selectOption } = useDispatch( STORE );

	return [
		Math.max( 0, Math.min( index ?? fallback, count - 1 ) ),
		( next ) => selectOption( switcherId, next ),
	];
}
