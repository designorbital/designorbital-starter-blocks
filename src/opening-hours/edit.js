/**
 * WordPress dependencies
 */
import {
	BlockControls,
	InspectorControls,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import {
	cloneBlock,
	createBlocksFromInnerBlocksTemplate,
} from '@wordpress/blocks';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	ToolbarButton,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import {
	DesignModal,
	DesignPlaceholder,
	usePatterns,
} from '../shared/design-picker';
import HoursPanel from '../shared/opening-hours/hours-panel';

/**
 * Editor view: a placeholder until a design is chosen, then the design.
 *
 * @param {Object}                       props               Props.
 * @param {string}                       props.name          Block name.
 * @param {string}                       props.clientId      Block client ID.
 * @param {Object}                       props.attributes    Block attributes.
 * @param {(attributes: Object) => void} props.setAttributes Updates attributes.
 * @return {Element} Block in the editor.
 */
export default function Edit( { name, clientId, attributes, setAttributes } ) {
	const [ isModalOpen, setModalOpen ] = useState( false );
	const patterns = usePatterns( name, clientId );
	const hasInnerBlocks = useSelect(
		( select ) => select( blockEditorStore ).getBlockCount( clientId ) > 0,
		[ clientId ]
	);
	const { replaceBlock, replaceInnerBlocks } =
		useDispatch( blockEditorStore );
	const blockProps = useBlockProps();
	const innerBlocksProps = useInnerBlocksProps( blockProps );

	const modal = isModalOpen && (
		<DesignModal
			name={ name }
			clientId={ clientId }
			onChoose={ ( blocks ) => {
				// The new design keeps the block's own hours.
				const { hoursSource, ownHours } = attributes;

				replaceBlock(
					clientId,
					blocks.map( ( block ) =>
						block.name === name
							? cloneBlock( block, { hoursSource, ownHours } )
							: block
					)
				);
			} }
			onClose={ () => setModalOpen( false ) }
		/>
	);

	if ( ! hasInnerBlocks ) {
		return (
			<div { ...blockProps }>
				<DesignPlaceholder
					name={ name }
					clientId={ clientId }
					instructions={ __(
						'Choose a design for your opening hours, or start blank.',
						'designorbital-starter-blocks'
					) }
					blankText={ __(
						'Choose a layout to start from.',
						'designorbital-starter-blocks'
					) }
					onOpen={ () => setModalOpen( true ) }
					onStart={ ( variation ) =>
						replaceInnerBlocks(
							clientId,
							createBlocksFromInnerBlocksTemplate(
								variation.innerBlocks
							),
							true
						)
					}
				/>
				{ modal }
			</div>
		);
	}

	return (
		<>
			{ patterns.length > 0 && (
				<BlockControls group="other">
					<ToolbarButton onClick={ () => setModalOpen( true ) }>
						{ __(
							'Change design',
							'designorbital-starter-blocks'
						) }
					</ToolbarButton>
				</BlockControls>
			) }
			<InspectorControls>
				<PanelBody
					title={ __( 'Days', 'designorbital-starter-blocks' ) }
				>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Day names',
							'designorbital-starter-blocks'
						) }
						value={ attributes.dayFormat }
						options={ [
							{
								value: 'long',
								label: __(
									'Full (Monday)',
									'designorbital-starter-blocks'
								),
							},
							{
								value: 'short',
								label: __(
									'Short (Mon)',
									'designorbital-starter-blocks'
								),
							},
						] }
						onChange={ ( dayFormat ) =>
							setAttributes( { dayFormat } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Group days with the same hours',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Such as “Monday – Friday” on one line.',
							'designorbital-starter-blocks'
						) }
						checked={ attributes.groupDays }
						onChange={ ( groupDays ) =>
							setAttributes( { groupDays } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<HoursPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			<div { ...innerBlocksProps } />
			{ modal }
		</>
	);
}
