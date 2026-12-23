/**
 * WordPress dependencies
 */
import {
	InnerBlocks,
	InspectorControls,
	useSettings,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import {
	BaseControl,
	ColorPalette,
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { useInstanceId } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/rotating-badge/editor';

/**
 * Internal dependencies
 */
import ScreenSizePicker from '../extensions/shared/screen-size-picker';
import {
	SCREEN_SIZES,
	getInheritedValue,
	setSizeValue,
} from '../extensions/shared/screen-sizes';
import { Ring } from './ring';
import './editor.scss';

const CENTER_BLOCKS = [
	'core/image',
	'core/heading',
	'core/paragraph',
	'designorbital-starter-blocks/number-counter',
	...( addon.CENTER_BLOCKS ?? [] ),
];

// Settings in a panel, spaced like core's.
const SETTINGS_STYLE = { display: 'grid', gap: 16 };

const TEMPLATE = [ [ 'core/heading', { level: 3, content: '25+' } ] ];

// Must match the limits in render.php.
const clamp = ( value, min, max, fallback ) =>
	Number.isFinite( value )
		? Math.min( max, Math.max( min, value ) )
		: fallback;

/**
 * The block in the editor: the same ring as on the site, with the centre
 * block editable in the middle.
 *
 * @param {Object}                  props
 * @param {Object}                  props.attributes    Block attributes.
 * @param {(attrs: Object) => void} props.setAttributes Updates attributes.
 * @param {string}                  props.clientId      Block client ID.
 */
export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		text,
		separator,
		repeat,
		textSize,
		startAngle,
		ringInset,
		fitText,
		centerBackground,
		centerColor,
		size,
		centerSize,
		spin,
		speed,
		direction,
		pauseOnHover,
		url,
		linkTarget,
	} = attributes;
	const [ screen, setScreen ] = useState( 'base' );
	const [ palette ] = useSettings( 'color.palette' );
	// Editor only, never saved: the ring stays still here unless previewed.
	const [ isPreviewing, setIsPreviewing ] = useState( false );
	const instanceId = useInstanceId( Edit, 'dosb-rotating-badge-editor' );
	const hasCenter = useSelect(
		( select ) => select( blockEditorStore ).getBlockCount( clientId ) > 0,
		[ clientId ]
	);

	const set = ( name ) => ( value ) => setAttributes( { [ name ]: value } );
	const base = clamp( size?.base, 40, 1200, 200 );
	const ring = {
		id: instanceId,
		text: ( text ?? '' ).trim(),
		separator,
		repeat: clamp( repeat, 1, 12, 2 ),
		view: base,
		textSize: clamp( textSize, 6, 120, 16 ),
		start: clamp( startAngle, 0, 359, 0 ),
		inset: clamp( ringInset, 0, 200, 0 ),
		fit: fitText !== false,
	};
	const rings = ring.text
		? ( addon.getRings?.( attributes, ring, Ring ) ?? [
				<Ring key="main" { ...ring } />,
			] )
		: [];

	const style = { '--dosb-rb-speed': `${ clamp( speed, 2, 120, 15 ) }s` };

	SCREEN_SIZES.forEach( ( { value } ) => {
		if ( size?.[ value ] ) {
			style[ `--dosb-rb-size-${ value }` ] = `${ size[ value ] }px`;
		}
		if ( centerSize?.[ value ] !== undefined ) {
			style[ `--dosb-rb-center-${ value }` ] =
				`${ centerSize[ value ] }px`;
		}
	} );

	const blockProps = useBlockProps( {
		className: clsx(
			{
				'dosb-rotating-badge--still': ! spin,
				'dosb-rotating-badge--reverse':
					direction === 'counterclockwise',
				'dosb-rotating-badge--pause-hover': pauseOnHover,
				'is-previewing': isPreviewing,
			},
			addon.getWrapperClasses?.( attributes )
		),
		style: { ...style, ...addon.getWrapperStyle?.( attributes ) },
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: clsx( 'dosb-rotating-badge__center', {
				'dosb-rotating-badge__center--filled': !! centerBackground,
			} ),
			style: {
				background: centerBackground || undefined,
				color: centerColor || undefined,
			},
		},
		{
			allowedBlocks: CENTER_BLOCKS,
			template: TEMPLATE,
			renderAppender: hasCenter ? false : InnerBlocks.ButtonBlockAppender,
		}
	);

	const sizeControl = ( name, label, values, min, fallback ) => {
		const inherited = getInheritedValue( values, screen );

		return (
			<RangeControl
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				label={ label }
				min={ min }
				max={ 800 }
				allowReset={ screen !== 'base' }
				value={ values?.[ screen ] }
				initialPosition={ inherited ?? fallback }
				help={
					screen !== 'base' && values?.[ screen ] === undefined
						? __(
								'Takes the size of the smaller screen until set.',
								'designorbital-starter-blocks'
							)
						: undefined
				}
				onChange={ ( value ) =>
					setAttributes( {
						[ name ]: setSizeValue(
							values,
							screen,
							value === undefined ? '' : value
						) ?? { base: fallback },
					} )
				}
			/>
		);
	};

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Text', 'designorbital-starter-blocks' ) }
				>
					<div style={ SETTINGS_STYLE }>
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Text',
								'designorbital-starter-blocks'
							) }
							value={ text }
							onChange={ set( 'text' ) }
						/>
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Separator',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'Shown between the repeats, such as • or ✦. Leave empty for a space.',
								'designorbital-starter-blocks'
							) }
							value={ separator }
							onChange={ set( 'separator' ) }
						/>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Fill the circle',
								'designorbital-starter-blocks'
							) }
							help={
								fitText !== false
									? __(
											'Each repeat is spaced out to fill its share of the circle.',
											'designorbital-starter-blocks'
										)
									: __(
											'The letters keep their own spacing (Styles > Typography > Letter spacing). For short text: text longer than the circle overlaps, so turn Fill back on.',
											'designorbital-starter-blocks'
										)
							}
							checked={ fitText !== false }
							onChange={ set( 'fitText' ) }
						/>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Repeat',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'How many times the text goes around.',
								'designorbital-starter-blocks'
							) }
							min={ 1 }
							max={ 12 }
							value={ repeat }
							onChange={ set( 'repeat' ) }
						/>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Text size',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'In pixels at the smallest screen size; the text grows and shrinks with the badge.',
								'designorbital-starter-blocks'
							) }
							min={ 6 }
							max={ 120 }
							value={ textSize }
							onChange={ set( 'textSize' ) }
						/>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Space around the text',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'Moves the text in from the edge, in pixels at the smallest screen size.',
								'designorbital-starter-blocks'
							) }
							min={ 0 }
							max={ 60 }
							value={ ringInset }
							onChange={ set( 'ringInset' ) }
						/>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Start position',
								'designorbital-starter-blocks'
							) }
							min={ 0 }
							max={ 359 }
							value={ startAngle }
							onChange={ set( 'startAngle' ) }
						/>
						{ addon.TextControls && (
							<addon.TextControls
								attributes={ attributes }
								setAttributes={ setAttributes }
							/>
						) }
					</div>
				</PanelBody>

				<PanelBody
					title={ __( 'Size', 'designorbital-starter-blocks' ) }
					initialOpen={ false }
				>
					<div style={ SETTINGS_STYLE }>
						<ScreenSizePicker
							value={ screen }
							onChange={ setScreen }
							filled={ SCREEN_SIZES.map(
								( { value } ) => value
							).filter(
								( value ) =>
									size?.[ value ] !== undefined ||
									centerSize?.[ value ] !== undefined
							) }
						/>
						{ sizeControl(
							'size',
							__( 'Badge size', 'designorbital-starter-blocks' ),
							size,
							40,
							200
						) }
						{ sizeControl(
							'centerSize',
							__( 'Centre size', 'designorbital-starter-blocks' ),
							centerSize,
							0,
							100
						) }
					</div>
				</PanelBody>

				<PanelBody
					title={ __( 'Motion', 'designorbital-starter-blocks' ) }
					initialOpen={ false }
				>
					<div style={ SETTINGS_STYLE }>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Rotate',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'Visitors who ask for less motion see it still.',
								'designorbital-starter-blocks'
							) }
							checked={ spin }
							onChange={ set( 'spin' ) }
						/>
						{ spin && (
							<>
								<ToggleControl
									__nextHasNoMarginBottom
									label={ __(
										'Preview animation',
										'designorbital-starter-blocks'
									) }
									help={ __(
										'Turns the ring here in the editor. On the site it always turns. Not saved.',
										'designorbital-starter-blocks'
									) }
									checked={ isPreviewing }
									onChange={ setIsPreviewing }
								/>
								<RangeControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									label={ __(
										'Seconds per turn',
										'designorbital-starter-blocks'
									) }
									min={ 2 }
									max={ 120 }
									value={ speed }
									onChange={ set( 'speed' ) }
								/>
								<SelectControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									label={ __(
										'Direction',
										'designorbital-starter-blocks'
									) }
									value={ direction }
									options={ [
										{
											value: 'clockwise',
											label: __(
												'Clockwise',
												'designorbital-starter-blocks'
											),
										},
										{
											value: 'counterclockwise',
											label: __(
												'Anticlockwise',
												'designorbital-starter-blocks'
											),
										},
									] }
									onChange={ set( 'direction' ) }
								/>
								<ToggleControl
									__nextHasNoMarginBottom
									label={ __(
										'Pause on hover',
										'designorbital-starter-blocks'
									) }
									checked={ pauseOnHover }
									onChange={ set( 'pauseOnHover' ) }
								/>
							</>
						) }
						{ addon.MotionControls && (
							<addon.MotionControls
								attributes={ attributes }
								setAttributes={ setAttributes }
							/>
						) }
					</div>
				</PanelBody>

				<PanelBody
					title={ __( 'Link', 'designorbital-starter-blocks' ) }
					initialOpen={ false }
				>
					<div style={ SETTINGS_STYLE }>
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							type="url"
							label={ __(
								'Link the whole badge',
								'designorbital-starter-blocks'
							) }
							placeholder="https://"
							value={ url }
							onChange={ set( 'url' ) }
						/>
						{ url && (
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __(
									'Open in a new tab',
									'designorbital-starter-blocks'
								) }
								checked={ linkTarget === '_blank' }
								onChange={ ( value ) =>
									setAttributes( {
										linkTarget: value ? '_blank' : '',
									} )
								}
							/>
						) }
					</div>
				</PanelBody>

				{ addon.Panels && (
					<addon.Panels
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
				) }
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={ __( 'Centre', 'designorbital-starter-blocks' ) }
					initialOpen={ false }
				>
					<div style={ SETTINGS_STYLE }>
						<BaseControl
							__nextHasNoMarginBottom
							id={ `${ instanceId }-center-background` }
							label={ __(
								'Background',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'With a background, the centre is a circle of the centre size.',
								'designorbital-starter-blocks'
							) }
						>
							<ColorPalette
								colors={ palette ?? [] }
								value={ centerBackground }
								enableAlpha
								onChange={ ( value ) =>
									setAttributes( {
										centerBackground: value ?? '',
									} )
								}
							/>
						</BaseControl>
						<BaseControl
							__nextHasNoMarginBottom
							id={ `${ instanceId }-center-color` }
							label={ __(
								'Text',
								'designorbital-starter-blocks'
							) }
						>
							<ColorPalette
								colors={ palette ?? [] }
								value={ centerColor }
								onChange={ ( value ) =>
									setAttributes( {
										centerColor: value ?? '',
									} )
								}
							/>
						</BaseControl>
					</div>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ rings.length > 0 && (
					<span className="dosb-rotating-badge__rings">
						{ rings }
					</span>
				) }
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
