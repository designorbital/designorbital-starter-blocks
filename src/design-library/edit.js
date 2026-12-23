/**
 * WordPress dependencies
 */
import { useState } from '@wordpress/element';
import { Placeholder, Button } from '@wordpress/components';
import {
	useBlockProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import DesignLibraryModal from './modal';
import { loadLibrary } from './library-content';
import { designLibraryIcon } from './icons';

export default function Edit( { clientId } ) {
	const [ isOpen, setIsOpen ] = useState( false );
	const { replaceBlocks } = useDispatch( blockEditorStore );
	// Starts loading the list before the click, so the popup opens faster.
	const prefetch = () => loadLibrary( 'patterns' ).catch( () => {} );

	return (
		<div { ...useBlockProps() }>
			<Placeholder
				icon={ designLibraryIcon }
				label={ __( 'Design Library', 'designorbital-starter-blocks' ) }
				instructions={ __(
					'Choose a ready-made pattern to insert here.',
					'designorbital-starter-blocks'
				) }
			>
				<Button
					variant="primary"
					onMouseEnter={ prefetch }
					onFocus={ prefetch }
					onClick={ () => setIsOpen( true ) }
				>
					{ __(
						'Open Design Library',
						'designorbital-starter-blocks'
					) }
				</Button>
			</Placeholder>
			{ isOpen && (
				<DesignLibraryModal
					onInsert={ ( blocks ) => replaceBlocks( clientId, blocks ) }
					onClose={ () => setIsOpen( false ) }
				/>
			) }
		</div>
	);
}
