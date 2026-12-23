/**
 * Responsive Order: the order of a Group inside a Row, per screen size.
 * The classes on the front end are added in includes/extensions/responsive-order.php.
 */

/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { PanelBody, SelectControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import ClearAttributes from '../shared/clear-attributes';
import ScreenSizePicker from '../shared/screen-size-picker';
import { getInheritedValue, setSizeValue } from '../shared/screen-sizes';
import './editor.scss';

const BLOCK = 'core/group';
const ATTRIBUTE = 'dosbResponsiveOrder';

// Must match dosb_responsive_order_values() in PHP.
const ORDERS = Array.from( { length: 10 }, ( _, index ) => ( {
	value: String( index ),
	label: String( index ),
} ) );

const isRowLayout = ( layout ) =>
	layout?.type === 'flex' && layout?.orientation !== 'vertical';

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/responsive-order/attribute',
	( settings, name ) =>
		name === BLOCK
			? {
					...settings,
					attributes: {
						...settings.attributes,
						[ ATTRIBUTE ]: { type: 'object' },
					},
				}
			: settings
);

function Panel( { clientId, attributes, setAttributes } ) {
	const [ size, setSize ] = useState( 'base' );
	const saved = attributes[ ATTRIBUTE ];

	const isInRow = useSelect(
		( select ) => {
			const { getBlockRootClientId, getBlockName, getBlockAttributes } =
				select( blockEditorStore );
			const parent = getBlockRootClientId( clientId );

			return (
				!! parent &&
				getBlockName( parent ) === BLOCK &&
				isRowLayout( getBlockAttributes( parent )?.layout )
			);
		},
		[ clientId ]
	);

	// Order only works inside a Row, so it is cleared once the block leaves one.
	if ( ! isInRow ) {
		return saved ? (
			<ClearAttributes
				names={ [ ATTRIBUTE ] }
				setAttributes={ setAttributes }
				value={ undefined }
			/>
		) : null;
	}

	const inherited = getInheritedValue( saved, size );

	return (
		<InspectorControls>
			<PanelBody
				title={ __(
					'Responsive Order (DesignOrbital)',
					'designorbital-starter-blocks'
				) }
				initialOpen={ false }
			>
				<div className="dosb-responsive-order">
					<ScreenSizePicker
						value={ size }
						onChange={ setSize }
						filled={ Object.keys( saved ?? {} ) }
					/>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Order', 'designorbital-starter-blocks' ) }
						help={ __(
							'Lower numbers come first in the Row.',
							'designorbital-starter-blocks'
						) }
						value={ saved?.[ size ] ?? '' }
						options={ [
							{
								value: '',
								label: inherited
									? sprintf(
											/* translators: %s: value from a smaller screen size. */
											__(
												'Inherit (%s)',
												'designorbital-starter-blocks'
											),
											inherited
										)
									: __(
											'Default (follows WordPress)',
											'designorbital-starter-blocks'
										),
							},
							...ORDERS,
						] }
						onChange={ ( value ) =>
							setAttributes( {
								[ ATTRIBUTE ]: setSizeValue(
									saved,
									size,
									value
								),
							} )
						}
					/>
				</div>
			</PanelBody>
		</InspectorControls>
	);
}

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( props.name !== BLOCK ) {
			return <BlockEdit { ...props } />;
		}

		return (
			<>
				<BlockEdit { ...props } />
				{ props.isSelected && <Panel { ...props } /> }
			</>
		);
	},
	'withResponsiveOrderControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/responsive-order/controls',
	withControls
);

const withEditorClass = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		const saved = props.attributes[ ATTRIBUTE ];

		if ( props.name !== BLOCK || ! saved ) {
			return <BlockListBlock { ...props } />;
		}

		return (
			<BlockListBlock
				{ ...props }
				className={ clsx(
					props.className,
					Object.entries( saved ).map(
						( [ size, value ] ) => `dosb-order-${ size }-${ value }`
					)
				) }
			/>
		);
	},
	'withResponsiveOrderEditorClass'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/responsive-order/editor-class',
	withEditorClass
);
