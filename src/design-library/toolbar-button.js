/**
 * WordPress dependencies
 */
import { createPortal, useEffect, useState } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { isUnmodifiedDefaultBlock } from '@wordpress/blocks';
import { subscribe, useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import DesignLibraryModal from './modal';
import { loadLibrary } from './library-content';
import logo from './logo.webp';

// The group of document tools that ends with Document Overview. The button
// goes right after it, so buttons other plugins append to the toolbar come
// after ours instead of pushing it aside.
const TOOLS_SELECTOR = '.editor-document-tools__left';
const TOOLBAR_SELECTOR = '.editor-header__toolbar, .edit-post-header__toolbar';

/**
 * Adds the "Design Library" button to the editor's top toolbar.
 *
 * The editor has no extension point there, so the button is portalled into
 * the toolbar, right after Document Overview. The store subscription puts it
 * back if the editor re-creates the toolbar.
 */
export default function ToolbarButton() {
	const [ isOpen, setIsOpen ] = useState( false );
	const [ container ] = useState( () => {
		const element = document.createElement( 'div' );
		element.className = 'dosb-toolbar-slot';
		return element;
	} );
	const [ isMounted, setIsMounted ] = useState( false );

	const { insertBlocks, replaceBlocks } = useDispatch( blockEditorStore );
	const { getBlock, getBlockIndex, getBlockRootClientId, selectedId } =
		useSelect( ( select ) => {
			const store = select( blockEditorStore );
			return {
				getBlock: store.getBlock,
				getBlockIndex: store.getBlockIndex,
				getBlockRootClientId: store.getBlockRootClientId,
				selectedId: store.getSelectedBlockClientId(),
			};
		}, [] );

	useEffect( () => {
		const mount = () => {
			if ( container.isConnected ) {
				return;
			}
			const tools = document.querySelector( TOOLS_SELECTOR );
			if ( tools ) {
				tools.after( container );
			} else {
				document
					.querySelector( TOOLBAR_SELECTOR )
					?.appendChild( container );
			}
			if ( container.isConnected ) {
				setIsMounted( true );
			}
		};

		mount();
		const unsubscribe = subscribe( mount );

		return () => {
			unsubscribe();
			container.remove();
		};
	}, [ container ] );

	// Inserts after the selected block, or at the end when nothing is selected.
	const handleInsert = ( blocks ) => {
		if ( ! selectedId ) {
			insertBlocks( blocks );
		} else if ( isUnmodifiedDefaultBlock( getBlock( selectedId ) ) ) {
			replaceBlocks( selectedId, blocks );
		} else {
			insertBlocks(
				blocks,
				getBlockIndex( selectedId ) + 1,
				getBlockRootClientId( selectedId )
			);
		}
	};

	const prefetch = () => loadLibrary( 'patterns' ).catch( () => {} );

	if ( ! isMounted ) {
		return null;
	}

	return createPortal(
		<>
			<Button
				className="dosb-toolbar-button"
				variant="primary"
				__next40pxDefaultSize
				aria-label={ __(
					'Design Library',
					'designorbital-starter-blocks'
				) }
				// Starts loading the list before the click, so the popup opens faster.
				onMouseEnter={ prefetch }
				onFocus={ prefetch }
				onClick={ () => setIsOpen( true ) }
			>
				<img
					className="dosb-toolbar-button__logo"
					src={ logo }
					alt=""
				/>
				<span className="dosb-toolbar-button__label">
					{ __( 'Design Library', 'designorbital-starter-blocks' ) }
				</span>
			</Button>
			{ isOpen && (
				<DesignLibraryModal
					onInsert={ handleInsert }
					onClose={ () => setIsOpen( false ) }
				/>
			) }
		</>,
		container
	);
}
