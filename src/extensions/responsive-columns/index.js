/**
 * Responsive Columns: columns per row, order and a filled last row for the
 * Columns block, and a width per screen size for each Column. The classes on
 * the front end are added in includes/extensions/responsive-columns.php.
 */

/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { PanelBody, SelectControl, ToggleControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import ScreenSizePicker from '../shared/screen-size-picker';
import { getBlockGap } from '../shared/gap';
import {
	SCREEN_SIZES,
	getInheritedValue,
	setSizeValue,
} from '../shared/screen-sizes';
import {
	ColumnWidthPanel,
	WIDTH_ATTRIBUTE,
	getWidthStyle,
} from './column-width';
import './editor.scss';

const BLOCK = 'core/columns';
const ATTRIBUTE = 'dosbResponsiveColumns';
const NO_SETTINGS = {};

// Values must match dosb_responsive_columns_settings() in PHP.
const SETTINGS = [
	{
		name: 'perRow',
		className: 'per-row',
		label: __( 'Columns per row', 'designorbital-starter-blocks' ),
		help: __(
			'A number gives every column the same width. All in one row keeps the widths set on each Column.',
			'designorbital-starter-blocks'
		),
		options: [
			{
				value: '1',
				label: __( '1 (stacked)', 'designorbital-starter-blocks' ),
			},
			...[ '2', '3', '4', '5', '6' ].map( ( value ) => ( {
				value,
				label: value,
			} ) ),
			{
				value: 'all',
				label: __( 'All in one row', 'designorbital-starter-blocks' ),
			},
		],
	},
	{
		name: 'order',
		className: 'order',
		label: __( 'Order', 'designorbital-starter-blocks' ),
		help: __(
			'Reversed shows the last column first, for example an image above its text on phones.',
			'designorbital-starter-blocks'
		),
		options: [
			{
				value: 'normal',
				label: __( 'Normal', 'designorbital-starter-blocks' ),
			},
			{
				value: 'reverse',
				label: __( 'Reversed', 'designorbital-starter-blocks' ),
			},
		],
	},
];

const getClasses = ( saved ) => [
	...SETTINGS.flatMap( ( { name, className } ) =>
		Object.entries( saved[ name ] ?? {} ).map(
			( [ size, value ] ) =>
				`dosb-cols-${ className }-${ size }-${ value }`
		)
	),
	...( saved.fillLastRow && saved.perRow ? [ 'dosb-cols-fill' ] : [] ),
];

// Equal columns need the gap; 1 per row and All in one row do not.
const needsGap = ( saved ) =>
	Object.values( saved.perRow ?? {} ).some(
		( value ) => value !== '1' && value !== 'all'
	);

const hasAllInOneRow = ( saved ) =>
	Object.values( saved?.perRow ?? {} ).includes( 'all' );

const inheritLabel = ( inherited ) =>
	inherited
		? sprintf(
				/* translators: %s: value from a smaller screen size. */
				__( 'Inherit (%s)', 'designorbital-starter-blocks' ),
				inherited
			)
		: __( 'Default (follows WordPress)', 'designorbital-starter-blocks' );

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/responsive-columns/attribute',
	( settings, name ) => {
		if ( name === BLOCK || name === 'core/column' ) {
			return {
				...settings,
				attributes: {
					...settings.attributes,
					[ name === BLOCK ? ATTRIBUTE : WIDTH_ATTRIBUTE ]: {
						type: 'object',
					},
				},
			};
		}

		return settings;
	}
);

function Panel( { attributes, setAttributes } ) {
	const [ size, setSize ] = useState( 'base' );
	const saved = attributes[ ATTRIBUTE ] ?? NO_SETTINGS;

	const save = ( next ) =>
		setAttributes( {
			[ ATTRIBUTE ]: Object.keys( next ).length ? next : undefined,
		} );

	const setValue = ( name, value ) => {
		const next = {
			...saved,
			[ name ]: setSizeValue( saved[ name ], size, value ),
		};

		if ( ! next[ name ] ) {
			delete next[ name ];
		}

		save( next );
	};

	const setFill = ( fill ) => {
		const next = { ...saved, fillLastRow: true };

		if ( ! fill ) {
			delete next.fillLastRow;
		}

		save( next );
	};

	const filled = SCREEN_SIZES.map( ( { value } ) => value ).filter(
		( name ) =>
			SETTINGS.some( ( setting ) => saved[ setting.name ]?.[ name ] )
	);

	return (
		<InspectorControls>
			<PanelBody
				title={ __(
					'Responsive Columns (DesignOrbital)',
					'designorbital-starter-blocks'
				) }
				initialOpen={ false }
			>
				<div className="dosb-responsive-columns">
					<ScreenSizePicker
						value={ size }
						onChange={ setSize }
						filled={ filled }
					/>
					{ SETTINGS.map( ( setting ) => {
						const inherited = getInheritedValue(
							saved[ setting.name ],
							size
						);

						return (
							<SelectControl
								key={ setting.name }
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ setting.label }
								help={ setting.help }
								value={ saved[ setting.name ]?.[ size ] ?? '' }
								options={ [
									{
										value: '',
										label: inheritLabel(
											setting.options.find(
												( option ) =>
													option.value === inherited
											)?.label
										),
									},
									...setting.options,
								] }
								onChange={ ( next ) =>
									setValue( setting.name, next )
								}
							/>
						);
					} ) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Fill the last row',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'All screen sizes. Columns left over on the last row grow to fill it, for example the third column when there are 2 per row. Works with a number in Columns per row.',
							'designorbital-starter-blocks'
						) }
						checked={ !! saved.fillLastRow }
						onChange={ setFill }
					/>
				</div>
			</PanelBody>
		</InspectorControls>
	);
}

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( props.name !== BLOCK && props.name !== 'core/column' ) {
			return <BlockEdit { ...props } />;
		}

		return (
			<>
				<BlockEdit { ...props } />
				{ props.isSelected &&
					( props.name === BLOCK ? (
						<Panel { ...props } />
					) : (
						<ColumnWidthPanel { ...props } />
					) ) }
			</>
		);
	},
	'withResponsiveColumnsControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/responsive-columns/controls',
	withControls
);

/**
 * A Column keeps its width in a Columns block with "All in one row", and gets
 * its responsive widths, which leave room for the parent's gap.
 *
 * @param {Object} props
 * @param {Object} props.BlockListBlock Block wrapper.
 */
function EditorColumn( { BlockListBlock, ...props } ) {
	const parentAttributes = useSelect(
		( select ) => {
			const { getBlockRootClientId, getBlockAttributes } =
				select( blockEditorStore );
			const parent = getBlockRootClientId( props.clientId );

			return parent ? getBlockAttributes( parent ) : null;
		},
		[ props.clientId ]
	);

	const keepWidth =
		!! props.attributes.width &&
		hasAllInOneRow( parentAttributes?.[ ATTRIBUTE ] );
	const { classes, style } = getWidthStyle(
		props.attributes[ WIDTH_ATTRIBUTE ],
		props.attributes.width,
		getBlockGap( parentAttributes, window.dosbColumnsGap )
	);

	if ( ! keepWidth && ! classes.length ) {
		return <BlockListBlock { ...props } />;
	}

	return (
		<BlockListBlock
			{ ...props }
			className={ clsx( props.className, classes ) }
			wrapperProps={ {
				...props.wrapperProps,
				style: {
					...props.wrapperProps?.style,
					...( keepWidth && {
						'--dosb-col-width': props.attributes.width,
					} ),
					...style,
				},
			} }
		/>
	);
}

const withEditorStyles = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		if (
			props.name === 'core/column' &&
			( props.attributes.width || props.attributes[ WIDTH_ATTRIBUTE ] )
		) {
			return (
				<EditorColumn { ...props } BlockListBlock={ BlockListBlock } />
			);
		}

		const saved = props.attributes[ ATTRIBUTE ];

		if ( props.name !== BLOCK || ! saved ) {
			return <BlockListBlock { ...props } />;
		}

		const style = needsGap( saved )
			? {
					...props.wrapperProps?.style,
					'--dosb-cols-gap': getBlockGap(
						props.attributes,
						window.dosbColumnsGap
					),
				}
			: props.wrapperProps?.style;

		return (
			<BlockListBlock
				{ ...props }
				className={ clsx( props.className, getClasses( saved ) ) }
				wrapperProps={ { ...props.wrapperProps, style } }
			/>
		);
	},
	'withResponsiveColumnsEditorStyles'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/responsive-columns/editor-styles',
	withEditorStyles
);
