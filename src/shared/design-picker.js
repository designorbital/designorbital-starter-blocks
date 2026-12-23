/**
 * Choosing a ready design, shared by the blocks that have patterns of their
 * own (registered with `blockTypes`): the empty block with Choose and Start
 * blank, and the window with every design.
 */

/**
 * WordPress dependencies
 */
import {
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- core's Query Loop uses the same pattern list; there is no stable one.
	__experimentalBlockPatternsList as BlockPatternsList,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- core's Query Loop uses the same picker; there is no stable one.
	__experimentalBlockVariationPicker as BlockVariationPicker,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { cloneBlock, store as blocksStore } from '@wordpress/blocks';
import { Button, Modal, Placeholder } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import './design-picker.scss';

/**
 * Returns the patterns made for a block.
 *
 * @param {string} name     Block name.
 * @param {string} clientId Block client ID.
 * @return {Array} Patterns.
 */
export function usePatterns( name, clientId ) {
	return useSelect(
		( select ) => {
			const { getBlockRootClientId, getPatternsByBlockTypes } =
				select( blockEditorStore );

			return getPatternsByBlockTypes(
				name,
				getBlockRootClientId( clientId )
			).filter( ( pattern ) => pattern.blocks?.[ 0 ]?.name === name );
		},
		[ name, clientId ]
	);
}

/**
 * The design window: every pattern made for the block.
 *
 * @param {Object}                  props          Props.
 * @param {string}                  props.name     Block name.
 * @param {string}                  props.clientId Block client ID.
 * @param {(blocks: Array) => void} props.onChoose Receives the design's blocks.
 * @param {() => void}              props.onClose  Closes the window.
 * @param {Element}                 props.children A question about the chosen design. WordPress closes
 *                                                 this window when another opens outside it.
 * @return {Element} Modal.
 */
export function DesignModal( { name, clientId, onChoose, onClose, children } ) {
	const patterns = usePatterns( name, clientId );

	return (
		<Modal
			title={ __( 'Choose a design', 'designorbital-starter-blocks' ) }
			onRequestClose={ onClose }
			isFullScreen
		>
			<div className="dosb-design-modal">
				<BlockPatternsList
					blockPatterns={ patterns }
					onClickPattern={ ( pattern, blocks ) =>
						// Without the pattern's name: WordPress locks blocks
						// that carry one, which hides the block's settings
						// behind "Edit pattern".
						onChoose(
							blocks.map( ( block ) =>
								cloneBlock( block, { metadata: undefined } )
							)
						)
					}
				/>
			</div>
			{ children }
		</Modal>
	);
}

/**
 * The empty block: choose a design, or start from a simple layout.
 *
 * @param {Object}                      props              Props.
 * @param {string}                      props.name         Block name.
 * @param {string}                      props.clientId     Block client ID.
 * @param {string}                      props.instructions Text above the buttons.
 * @param {string}                      props.blankText    Text above the layouts.
 * @param {() => void}                  props.onOpen       Opens the design window.
 * @param {(variation: Object) => void} props.onStart      Receives the chosen layout.
 * @return {Element} Placeholder.
 */
export function DesignPlaceholder( {
	name,
	clientId,
	instructions,
	blankText,
	onOpen,
	onStart,
} ) {
	const [ isStartingBlank, setStartingBlank ] = useState( false );
	const patterns = usePatterns( name, clientId );
	const { variations, blockType } = useSelect(
		( select ) => ( {
			variations: select( blocksStore ).getBlockVariations(
				name,
				'block'
			),
			blockType: select( blocksStore ).getBlockType( name ),
		} ),
		[ name ]
	);

	return isStartingBlank ? (
		<BlockVariationPicker
			icon={ blockType?.icon?.src }
			label={ blockType?.title }
			instructions={ blankText }
			variations={ variations }
			onSelect={ onStart }
		/>
	) : (
		<Placeholder
			icon={ blockType?.icon?.src }
			label={ blockType?.title }
			instructions={ instructions }
		>
			{ patterns.length > 0 && (
				<Button
					__next40pxDefaultSize
					variant="primary"
					onClick={ onOpen }
				>
					{ __( 'Choose', 'designorbital-starter-blocks' ) }
				</Button>
			) }
			<Button
				__next40pxDefaultSize
				variant="secondary"
				onClick={ () => setStartingBlank( true ) }
			>
				{ __( 'Start blank', 'designorbital-starter-blocks' ) }
			</Button>
		</Placeholder>
	);
}
