/**
 * Price Switcher in the editor: a choice of starting points while empty, the
 * list of options in the sidebar, and the design itself in the canvas.
 */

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
	createBlocksFromInnerBlocksTemplate,
	store as blocksStore,
} from '@wordpress/blocks';
import {
	Button,
	Flex,
	PanelBody,
	SelectControl,
	TextControl,
	ToolbarButton,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- core uses the same dialog; there is no stable one.
	__experimentalConfirmDialog as ConfirmDialog,
} from '@wordpress/components';
import { useDispatch, useRegistry } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { chevronDown, chevronUp, trash } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import {
	DesignModal,
	DesignPlaceholder,
	usePatterns,
} from '../shared/design-picker';
import useSelectedOption, { SWITCHER } from '../shared/price-switcher/selected';
import { getPrices, isUntouched, keepContent } from './designs';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/price-switcher/editor';

const PRICE = 'designorbital-starter-blocks/switch-price';
const MAX_OPTIONS = addon.maxOptions ?? 3;

/**
 * The design window. A new design takes over the options and prices, and asks
 * first when it has no place for all of them.
 *
 * @param {Object}     props          Props.
 * @param {string}     props.clientId Block client ID.
 * @param {() => void} props.onClose  Closes the window.
 * @return {Element} Modal.
 */
function Designs( { clientId, onClose } ) {
	const registry = useRegistry();
	const { replaceBlock } = useDispatch( blockEditorStore );
	const patterns = usePatterns( SWITCHER, clientId );
	const [ pending, setPending ] = useState( null );

	const choose = ( [ design ] ) => {
		const current = registry
			.select( blockEditorStore )
			.getBlock( clientId );
		const samples = [
			...patterns.map( ( { blocks } ) => blocks[ 0 ] ),
			...registry
				.select( blocksStore )
				.getBlockVariations( SWITCHER, 'block' )
				.map( ( { attributes, innerBlocks } ) => ( {
					attributes,
					innerBlocks:
						createBlocksFromInnerBlocksTemplate( innerBlocks ),
				} ) ),
		];

		if (
			! current.attributes.options.length ||
			isUntouched( current, samples )
		) {
			replaceBlock( clientId, design );
			return;
		}

		const block = keepContent( current, design );
		const lost =
			getPrices( current.innerBlocks ).length -
			getPrices( design.innerBlocks ).length;

		if ( lost > 0 ) {
			setPending( { block, lost } );
			return;
		}

		replaceBlock( clientId, block );
	};

	return (
		<DesignModal
			name={ SWITCHER }
			clientId={ clientId }
			onChoose={ choose }
			onClose={ onClose }
		>
			{ pending && (
				<ConfirmDialog
					isOpen
					confirmButtonText={ __(
						'Use this design',
						'designorbital-starter-blocks'
					) }
					onConfirm={ () => replaceBlock( clientId, pending.block ) }
					onCancel={ () => setPending( null ) }
				>
					{ sprintf(
						/* translators: %d: number of prices. */
						_n(
							'This design has fewer prices than yours. Your last %d price will be removed.',
							'This design has fewer prices than yours. Your last %d prices will be removed.',
							pending.lost,
							'designorbital-starter-blocks'
						),
						pending.lost
					) }
				</ConfirmDialog>
			) }
		</DesignModal>
	);
}

function Start( { clientId, setAttributes } ) {
	const [ isChoosing, setChoosing ] = useState( false );
	const { replaceInnerBlocks } = useDispatch( blockEditorStore );

	return (
		<div { ...useBlockProps() }>
			<DesignPlaceholder
				name={ SWITCHER }
				clientId={ clientId }
				instructions={ __(
					'Choose a design for your prices, or start blank.',
					'designorbital-starter-blocks'
				) }
				blankText={ __(
					'Choose what visitors switch between. You can change the options later.',
					'designorbital-starter-blocks'
				) }
				onOpen={ () => setChoosing( true ) }
				onStart={ ( variation ) => {
					setAttributes( variation.attributes );
					replaceInnerBlocks(
						clientId,
						createBlocksFromInnerBlocksTemplate(
							variation.innerBlocks
						),
						true
					);
				} }
			/>
			{ isChoosing && (
				<Designs
					clientId={ clientId }
					onClose={ () => setChoosing( false ) }
				/>
			) }
		</div>
	);
}

function Options( { attributes, setAttributes, clientId } ) {
	const { options, selected, label } = attributes;
	const registry = useRegistry();
	const [ current, setCurrent ] = useSelectedOption(
		clientId,
		selected,
		options.length
	);

	const update = ( index, changes ) =>
		setAttributes( {
			options: options.map( ( option, i ) =>
				i === index ? { ...option, ...changes } : option
			),
		} );

	// Moves every price along with its option. `order` lists, for each new
	// place, the old one.
	const reorder = ( order ) => {
		const { getBlockAttributes, getBlockName, getBlockParentsByBlockName } =
			registry.select( blockEditorStore );
		const { getClientIdsOfDescendants } =
			registry.select( blockEditorStore );
		const { updateBlockAttributes } = registry.dispatch( blockEditorStore );
		const prices = getClientIdsOfDescendants( clientId ).filter(
			( id ) =>
				getBlockName( id ) === PRICE &&
				getBlockParentsByBlockName( id, SWITCHER, true )[ 0 ] ===
					clientId
		);

		registry.batch( () => {
			prices.forEach( ( id ) => {
				const saved = getBlockAttributes( id ).prices;

				updateBlockAttributes( id, {
					prices: order.map( ( from ) => saved[ from ] ?? '' ),
				} );
			} );
			setAttributes( {
				options: order.map( ( from ) => options[ from ] ),
				selected: Math.max( 0, order.indexOf( selected ) ),
			} );
			setCurrent( Math.max( 0, order.indexOf( current ) ) );
		} );
	};

	const places = options.map( ( option, index ) => index );

	const swap = ( a, b ) => {
		const order = [ ...places ];
		[ order[ a ], order[ b ] ] = [ order[ b ], order[ a ] ];
		reorder( order );
	};

	return (
		<PanelBody title={ __( 'Options', 'designorbital-starter-blocks' ) }>
			{ options.map( ( option, index ) => {
				const name =
					option.label ||
					sprintf(
						/* translators: %d: number of the option. */
						__( 'Option %d', 'designorbital-starter-blocks' ),
						index + 1
					);

				return (
					<div className="dosb-price-switcher-option" key={ index }>
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ sprintf(
								/* translators: %d: number of the option. */
								__(
									'Option %d',
									'designorbital-starter-blocks'
								),
								index + 1
							) }
							value={ option.label ?? '' }
							onChange={ ( value ) =>
								update( index, { label: value } )
							}
						/>
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Note',
								'designorbital-starter-blocks'
							) }
							placeholder={ __(
								'Such as “10–25 kg”',
								'designorbital-starter-blocks'
							) }
							value={ option.note ?? '' }
							onChange={ ( value ) =>
								update( index, { note: value || undefined } )
							}
						/>
						<Flex justify="flex-start" gap={ 1 }>
							<Button
								size="small"
								icon={ chevronUp }
								label={ sprintf(
									/* translators: %s: name of the option. */
									__(
										'Move %s up',
										'designorbital-starter-blocks'
									),
									name
								) }
								disabled={ index === 0 }
								accessibleWhenDisabled
								onClick={ () => swap( index, index - 1 ) }
							/>
							<Button
								size="small"
								icon={ chevronDown }
								label={ sprintf(
									/* translators: %s: name of the option. */
									__(
										'Move %s down',
										'designorbital-starter-blocks'
									),
									name
								) }
								disabled={ index === options.length - 1 }
								accessibleWhenDisabled
								onClick={ () => swap( index, index + 1 ) }
							/>
							<Button
								size="small"
								icon={ trash }
								label={ sprintf(
									/* translators: %s: name of the option. */
									__(
										'Remove %s and its prices',
										'designorbital-starter-blocks'
									),
									name
								) }
								disabled={ options.length < 2 }
								accessibleWhenDisabled
								onClick={ () =>
									reorder(
										places.filter(
											( place ) => place !== index
										)
									)
								}
							/>
						</Flex>
					</div>
				);
			} ) }
			{ options.length < MAX_OPTIONS && (
				<Button
					__next40pxDefaultSize
					variant="secondary"
					onClick={ () => {
						setAttributes( {
							options: [
								...options,
								{
									label: __(
										'New option',
										'designorbital-starter-blocks'
									),
								},
							],
						} );
						setCurrent( options.length );
					} }
				>
					{ __( 'Add option', 'designorbital-starter-blocks' ) }
				</Button>
			) }
			<SelectControl
				__next40pxDefaultSize
				label={ __( 'Shown first', 'designorbital-starter-blocks' ) }
				value={ String( selected ) }
				options={ options.map( ( option, index ) => ( {
					value: String( index ),
					label: option.label || String( index + 1 ),
				} ) ) }
				onChange={ ( value ) => {
					setAttributes( { selected: Number( value ) } );
					setCurrent( Number( value ) );
				} }
			/>
			<TextControl
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				label={ __(
					'Name for screen readers',
					'designorbital-starter-blocks'
				) }
				help={ __(
					'What the options are, such as “Size” or “Billing”.',
					'designorbital-starter-blocks'
				) }
				value={ label }
				onChange={ ( value ) => setAttributes( { label: value } ) }
			/>
		</PanelBody>
	);
}

function Design( props ) {
	const [ isChoosing, setChoosing ] = useState( false );
	const patterns = usePatterns( SWITCHER, props.clientId );
	const innerBlocksProps = useInnerBlocksProps( useBlockProps() );

	return (
		<>
			{ patterns.length > 0 && (
				<BlockControls group="other">
					<ToolbarButton onClick={ () => setChoosing( true ) }>
						{ __(
							'Change design',
							'designorbital-starter-blocks'
						) }
					</ToolbarButton>
				</BlockControls>
			) }
			<InspectorControls>
				<Options { ...props } />
			</InspectorControls>
			<div { ...innerBlocksProps } />
			{ isChoosing && (
				<Designs
					clientId={ props.clientId }
					onClose={ () => setChoosing( false ) }
				/>
			) }
		</>
	);
}

/**
 * The block in the editor.
 *
 * @param {Object} props Block props.
 * @return {Element} Block.
 */
export default function Edit( props ) {
	return props.attributes.options.length ? (
		<Design { ...props } />
	) : (
		<Start { ...props } />
	);
}
