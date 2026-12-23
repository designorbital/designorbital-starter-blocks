/**
 * WordPress dependencies
 */
import { store as blockEditorStore } from '@wordpress/block-editor';
import { useDispatch } from '@wordpress/data';
import { useEffect } from '@wordpress/element';

/**
 * Clears options that no longer apply to the block, so they cannot come back
 * on by themselves later. Rendered only while there is something to clear.
 *
 * @param {Object}                       props
 * @param {string[]}                     props.names         Attributes to clear.
 * @param {(attributes: Object) => void} props.setAttributes Block attribute setter.
 * @param {Object|string|undefined}      props.value         What the attributes become.
 */
export default function ClearAttributes( { names, setAttributes, ...rest } ) {
	// `undefined` is a valid value: it removes the attribute.
	const value = 'value' in rest ? rest.value : '';

	const { __unstableMarkNextChangeAsNotPersistent: mergeWithLastChange } =
		useDispatch( blockEditorStore );
	const key = names.join();

	useEffect( () => {
		// One Undo restores the user's change and these options together.
		mergeWithLastChange();
		setAttributes(
			Object.fromEntries( key.split( ',' ).map( ( n ) => [ n, value ] ) )
		);
	}, [ key, value, mergeWithLastChange, setAttributes ] );

	return null;
}
