/**
 * The slider's sidebar panels. Add-ons can add their own choices and
 * controls.
 */

/**
 * WordPress dependencies
 */
import {
	// Core's own color dropdowns for the Styles tab, used by core blocks.
	/* eslint-disable @wordpress/no-unsafe-wp-apis */
	__experimentalColorGradientSettingsDropdown as ColorGradientSettingsDropdown,
	__experimentalUseMultipleOriginColorsAndGradients as useMultipleOriginColorsAndGradients,
	/* eslint-enable @wordpress/no-unsafe-wp-apis */
	InspectorControls,
} from '@wordpress/block-editor';
import {
	/* eslint-disable @wordpress/no-unsafe-wp-apis */
	__experimentalAlignmentMatrixControl as AlignmentMatrixControl,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
	/* eslint-enable @wordpress/no-unsafe-wp-apis */
	BaseControl,
	Notice,
	PanelBody,
	RangeControl,
	SelectControl,
	ToggleControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import {
	FIELDS,
	PLACEMENTS,
	getSetting,
	getSliderLayout,
	hasArrowsOnSlides,
	isAvailable,
	withSetting,
} from './settings';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/slider/panel';

/**
 * Options for a SelectControl: the given ones plus those of add-ons, in the
 * order the setting lists its values.
 *
 * @param {string}   key     Setting name.
 * @param {Object[]} options Value and label pairs.
 * @return {Object[]} Options.
 */
const choices = ( key, options ) => {
	const all = [ ...options, ...( addon.CHOICES?.[ key ] ?? [] ) ];

	return FIELDS[ key ].values
		.map( ( value ) => all.find( ( option ) => option.value === value ) )
		.filter( Boolean );
};

/**
 * A SelectControl for a choice, left out when there is nothing to choose.
 *
 * @param {Object}   props
 * @param {string}   props.name    Setting name.
 * @param {Object[]} props.options Value and label pairs.
 * @return {Element|null} Control.
 */
function Choice( { name, options, ...props } ) {
	const list = choices( name, options );

	return list.length > 1 ? (
		<SelectControl
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			options={ list }
			{ ...props }
		/>
	) : null;
}

/**
 * The settings in the Settings tab.
 *
 * @param {Object}                    props
 * @param {Object}                    props.settings      Saved settings.
 * @param {(next: Object) => void}    props.onChange      Called with new settings.
 * @param {import('react').ReactNode} [props.notice]      Shown above the panels.
 * @param {(title: string) => string} [props.formatTitle] Changes the panel titles.
 * @param {string}                    [props.fillNote]    Shown instead of Fill height, where another block fills.
 */
export function SliderSettings( {
	settings = {},
	onChange,
	notice,
	formatTitle = ( title ) => title,
	fillNote,
} ) {
	const get = ( key ) => getSetting( settings, key );
	const set = ( key ) => ( value ) =>
		onChange( withSetting( settings, key, value ) );

	const toggle = ( key, label, help ) =>
		isAvailable( key ) ? (
			<ToggleControl
				__nextHasNoMarginBottom
				label={ label }
				help={ help }
				checked={ !! get( key ) }
				onChange={ set( key ) }
			/>
		) : null;

	// An optional size: empty until set, showing the default it falls back to.
	const spacing = ( key, label, fallback, help ) => (
		<RangeControl
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			label={ label }
			help={ help }
			value={ get( key ) ?? undefined }
			initialPosition={ fallback }
			min={ FIELDS[ key ].min }
			max={ FIELDS[ key ].max }
			allowReset
			resetFallbackValue={ undefined }
			onChange={ set( key ) }
		/>
	);

	// Left, center and right, saved as start, center and end so they swap
	// sides on right-to-left sites.
	const align = ( key, label ) => (
		<ToggleGroupControl
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			isBlock
			label={ label }
			value={ get( key ) }
			onChange={ set( key ) }
		>
			<ToggleGroupControlOption
				value="start"
				label={ __( 'Left', 'designorbital-starter-blocks' ) }
			/>
			<ToggleGroupControlOption
				value="center"
				label={ __( 'Center', 'designorbital-starter-blocks' ) }
			/>
			<ToggleGroupControlOption
				value="end"
				label={ __( 'Right', 'designorbital-starter-blocks' ) }
			/>
		</ToggleGroupControl>
	);

	// The place on the slide, picked as the Cover block picks its content
	// position. The middle is not offered, so controls never cover the content.
	const placement = ( key, label ) => (
		<BaseControl
			__nextHasNoMarginBottom
			id={ `dosb-slider-${ key }` }
			label={ label }
			help={ __(
				'The middle is not available, so the slide content stays clear.',
				'designorbital-starter-blocks'
			) }
		>
			<AlignmentMatrixControl
				id={ `dosb-slider-${ key }` }
				value={ get( key ) }
				onChange={ ( value ) => {
					if ( PLACEMENTS.includes( value ) ) {
						set( key )( value );
					}
				} }
			/>
		</BaseControl>
	);

	// The edge a distance is measured from, named as the visitor sees it.
	const EDGES = {
		left: __( 'From the left edge (px)', 'designorbital-starter-blocks' ),
		right: __( 'From the right edge (px)', 'designorbital-starter-blocks' ),
		top: __( 'From the top edge (px)', 'designorbital-starter-blocks' ),
		bottom: __(
			'From the bottom edge (px)',
			'designorbital-starter-blocks'
		),
		start: __( 'From the left edge (px)', 'designorbital-starter-blocks' ),
		end: __( 'From the right edge (px)', 'designorbital-starter-blocks' ),
	};
	const FROM_SLIDES = __(
		'Space from the slides (px)',
		'designorbital-starter-blocks'
	);

	/**
	 * The side (X) and top/bottom (Y) distances of a group of controls. A
	 * distance shows only where it has an edge to be measured from.
	 *
	 * @param {string} prefix Setting prefix: `arrows` or `pagination`.
	 * @param {Object} where  Where the controls sit: `placement` on the slide,
	 *                        or `row` with its `align`.
	 * @return {Element[]} Controls.
	 */
	const distances = ( prefix, where ) => {
		const items = [];

		if ( where.placement ) {
			const [ vertical, horizontal ] = where.placement.split( ' ' );

			if ( horizontal !== 'center' ) {
				items.push( [ 'X', EDGES[ horizontal ], 16 ] );
			}

			if ( vertical !== 'center' ) {
				items.push( [ 'Y', EDGES[ vertical ], 16 ] );
			}
		} else {
			items.push( [ 'Y', FROM_SLIDES, 16 ] );

			if ( where.align && where.align !== 'center' ) {
				items.push( [ 'X', EDGES[ where.align ], 0 ] );
			}
		}

		return items.map( ( [ axis, label, fallback ] ) => (
			<div key={ axis }>
				{ spacing( `${ prefix }Offset${ axis }`, label, fallback ) }
			</div>
		) );
	};

	// Helpers handed to add-on controls.
	const controls = { get, set, spacing, align, placement, distances };

	const range = ( key, label, field, props = {} ) => (
		<RangeControl
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			label={ label }
			value={ get( key ) }
			min={ field.min }
			max={ field.max }
			onChange={ ( value ) => set( key )( value ?? field.default ) }
			{ ...props }
		/>
	);

	return (
		<>
			<PanelBody
				title={ formatTitle(
					__( 'Layout', 'designorbital-starter-blocks' )
				) }
			>
				{ notice }
				{ addon.LayoutControls && (
					<addon.LayoutControls
						settings={ settings }
						onChange={ onChange }
						toggle={ toggle }
					/>
				) }
				{ fillNote ? (
					<p className="components-base-control__help">
						{ fillNote }
					</p>
				) : (
					toggle(
						'fillHeight',
						__( 'Fill height', 'designorbital-starter-blocks' ),
						__(
							'Stretch to the height of the block it sits in, e.g. a grid column next to taller content. Where it stands alone, slides keep their own height.',
							'designorbital-starter-blocks'
						)
					)
				) }
				{ ( fillNote || ! get( 'fillHeight' ) ) &&
					toggle(
						'autoHeight',
						__(
							'Fit height to each slide',
							'designorbital-starter-blocks'
						),
						__(
							'Off keeps every slide as tall as the tallest one.',
							'designorbital-starter-blocks'
						)
					) }
			</PanelBody>

			<PanelBody
				title={ formatTitle(
					__( 'Motion', 'designorbital-starter-blocks' )
				) }
				initialOpen={ false }
			>
				<Choice
					name="effect"
					label={ __( 'Effect', 'designorbital-starter-blocks' ) }
					value={ get( 'effect' ) }
					options={ [
						{
							value: 'slide',
							label: __(
								'Slide',
								'designorbital-starter-blocks'
							),
						},
					] }
					onChange={ set( 'effect' ) }
				/>
				{ range(
					'speed',
					__(
						'Transition speed (ms)',
						'designorbital-starter-blocks'
					),
					{ min: 100, max: 5000, default: 500 },
					{ step: 100 }
				) }
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __(
						'After the last slide',
						'designorbital-starter-blocks'
					) }
					value={ get( 'end' ) }
					options={ [
						{
							value: 'rewind',
							label: __(
								'Go back to the first',
								'designorbital-starter-blocks'
							),
						},
						{
							value: 'loop',
							label: __(
								'Loop without end',
								'designorbital-starter-blocks'
							),
						},
						{
							value: 'stop',
							label: __( 'Stop', 'designorbital-starter-blocks' ),
						},
					] }
					onChange={ set( 'end' ) }
				/>
				{ toggle(
					'touch',
					__( 'Swipe and drag', 'designorbital-starter-blocks' )
				) }
				{ addon.MotionControls && (
					<addon.MotionControls { ...controls } toggle={ toggle } />
				) }
			</PanelBody>

			<PanelBody
				title={ formatTitle(
					__( 'Autoplay', 'designorbital-starter-blocks' )
				) }
				initialOpen={ false }
			>
				{ toggle(
					'autoplay',
					__( 'Play automatically', 'designorbital-starter-blocks' ),
					__(
						'Visitors who ask their device for less motion are not shown autoplay.',
						'designorbital-starter-blocks'
					)
				) }
				{ get( 'autoplay' ) && (
					<>
						{ range(
							'delay',
							__(
								'Time per slide (ms)',
								'designorbital-starter-blocks'
							),
							{ min: 1000, max: 20000, default: 5000 },
							{ step: 500 }
						) }
						{ toggle(
							'pauseOnHover',
							__(
								'Pause on hover',
								'designorbital-starter-blocks'
							)
						) }
						{ toggle(
							'pauseButton',
							__(
								'Pause button',
								'designorbital-starter-blocks'
							),
							__(
								'Lets visitors stop the movement, as accessibility guidelines ask.',
								'designorbital-starter-blocks'
							)
						) }
						{ addon.AutoplayControls && (
							<addon.AutoplayControls
								{ ...controls }
								toggle={ toggle }
							/>
						) }
					</>
				) }
			</PanelBody>

			<PanelBody
				title={ formatTitle(
					__( 'Arrows', 'designorbital-starter-blocks' )
				) }
				initialOpen={ false }
			>
				{ toggle(
					'arrows',
					__( 'Show arrows', 'designorbital-starter-blocks' )
				) }
				{ get( 'arrows' ) && (
					<>
						<Choice
							name="arrowsPosition"
							label={ __(
								'Position',
								'designorbital-starter-blocks'
							) }
							value={ get( 'arrowsPosition' ) }
							options={ [
								{
									value: 'sides',
									label: __(
										'On the sides',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'outside',
									label: __(
										'Outside the slides',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'bottom',
									label: __(
										'Below the slides',
										'designorbital-starter-blocks'
									),
								},
							] }
							onChange={ set( 'arrowsPosition' ) }
						/>
						{ [ 'sides', 'outside' ].includes(
							get( 'arrowsPosition' )
						) && (
							<ToggleGroupControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								isBlock
								label={ __(
									'Height',
									'designorbital-starter-blocks'
								) }
								value={ get( 'arrowsAlign' ) }
								onChange={ set( 'arrowsAlign' ) }
							>
								<ToggleGroupControlOption
									value="top"
									label={ __(
										'Top',
										'designorbital-starter-blocks'
									) }
								/>
								<ToggleGroupControlOption
									value="center"
									label={ __(
										'Middle',
										'designorbital-starter-blocks'
									) }
								/>
								<ToggleGroupControlOption
									value="bottom"
									label={ __(
										'Bottom',
										'designorbital-starter-blocks'
									) }
								/>
							</ToggleGroupControl>
						) }
						{ addon.ArrowsControls && (
							<addon.ArrowsControls { ...controls } />
						) }
						{ get( 'arrowsPosition' ) === 'sides' && (
							<>
								{ spacing(
									'arrowsOffsetX',
									__(
										'From the side edges (px)',
										'designorbital-starter-blocks'
									),
									12
								) }
								{ get( 'arrowsAlign' ) !== 'center' &&
									spacing(
										'arrowsOffsetY',
										EDGES[ get( 'arrowsAlign' ) ],
										12
									) }
							</>
						) }
						{ get( 'arrowsPosition' ) === 'outside' && (
							<>
								{ spacing( 'arrowsOffsetX', FROM_SLIDES, 12 ) }
								{ get( 'arrowsAlign' ) !== 'center' &&
									spacing(
										'arrowsOffsetY',
										EDGES[ get( 'arrowsAlign' ) ],
										0
									) }
							</>
						) }
						{ get( 'arrowsPosition' ) === 'bottom' &&
							spacing( 'arrowsOffsetY', FROM_SLIDES, 16 ) }
						{ hasArrowsOnSlides(
							getSliderLayout( settings ),
							settings
						) &&
							toggle(
								'arrowsHover',
								__(
									'Show arrows on hover only',
									'designorbital-starter-blocks'
								),
								__(
									'Arrows appear when the mouse is over the slider or a key moves focus into it. Touch screens always show them. In the editor they stay visible.',
									'designorbital-starter-blocks'
								)
							) }
						<Choice
							name="arrowIcon"
							label={ __(
								'Icon',
								'designorbital-starter-blocks'
							) }
							value={ get( 'arrowIcon' ) }
							options={ [
								{
									value: 'chevron',
									label: __(
										'Chevron',
										'designorbital-starter-blocks'
									),
								},
							] }
							onChange={ set( 'arrowIcon' ) }
						/>
						{ range(
							'arrowSize',
							__( 'Size (px)', 'designorbital-starter-blocks' ),
							{ min: 24, max: 96, default: 44 }
						) }
					</>
				) }
			</PanelBody>

			<PanelBody
				title={ formatTitle(
					__( 'Pagination', 'designorbital-starter-blocks' )
				) }
				initialOpen={ false }
			>
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __(
						'Show pagination',
						'designorbital-starter-blocks'
					) }
					checked={ get( 'showPagination' ) }
					onChange={ ( show ) => {
						// Also clears "None", the older way to hide it.
						const next = withSetting(
							settings,
							'showPagination',
							show
						);

						if ( show && next.pagination === 'none' ) {
							delete next.pagination;
						}

						onChange( next );
					} }
				/>
				{ get( 'showPagination' ) && (
					<Choice
						name="pagination"
						label={ __( 'Type', 'designorbital-starter-blocks' ) }
						value={ get( 'pagination' ) }
						options={ [
							{
								value: 'dots',
								label: __(
									'Dots',
									'designorbital-starter-blocks'
								),
							},
						] }
						onChange={ set( 'pagination' ) }
					/>
				) }
				{ get( 'pagination' ) === 'dots' && (
					<>
						<Choice
							name="dotStyle"
							label={ __(
								'Dot style',
								'designorbital-starter-blocks'
							) }
							value={ get( 'dotStyle' ) }
							options={ [
								{
									value: 'pill',
									label: __(
										'Pill',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'dots',
									label: __(
										'Dots',
										'designorbital-starter-blocks'
									),
								},
							] }
							help={ addon.dotStyleHelp?.( get ) }
							onChange={ set( 'dotStyle' ) }
						/>
						{ spacing(
							'dotSize',
							__(
								'Dot size (px)',
								'designorbital-starter-blocks'
							),
							10
						) }
						{ spacing(
							'dotGap',
							__(
								'Space between dots (px)',
								'designorbital-starter-blocks'
							),
							12
						) }
					</>
				) }
				{ get( 'pagination' ) !== 'none' && (
					<>
						<Choice
							name="paginationPosition"
							label={ __(
								'Position',
								'designorbital-starter-blocks'
							) }
							value={ get( 'paginationPosition' ) }
							options={ [
								{
									value: 'below',
									label: __(
										'Below the slides',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'overlay',
									label: __(
										'Over the slides',
										'designorbital-starter-blocks'
									),
								},
							] }
							onChange={ set( 'paginationPosition' ) }
						/>
						{ get( 'paginationPosition' ) === 'overlay'
							? placement(
									'paginationPlacement',
									__(
										'Place on the slide',
										'designorbital-starter-blocks'
									)
								)
							: align(
									'paginationAlign',
									__(
										'Alignment',
										'designorbital-starter-blocks'
									)
								) }
						{ get( 'paginationPosition' ) === 'overlay' &&
							get( 'pagination' ) === 'dots' && (
								<ToggleGroupControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									isBlock
									label={ __(
										'Direction',
										'designorbital-starter-blocks'
									) }
									value={ get( 'paginationDirection' ) }
									onChange={ set( 'paginationDirection' ) }
								>
									<ToggleGroupControlOption
										value="horizontal"
										label={ __(
											'Row',
											'designorbital-starter-blocks'
										) }
									/>
									<ToggleGroupControlOption
										value="vertical"
										label={ __(
											'Column',
											'designorbital-starter-blocks'
										) }
									/>
								</ToggleGroupControl>
							) }
						{ distances(
							'pagination',
							get( 'paginationPosition' ) === 'overlay'
								? { placement: get( 'paginationPlacement' ) }
								: { align: get( 'paginationAlign' ) }
						) }
						{ get( 'arrows' ) &&
							get( 'arrowsPosition' ) === 'sides' &&
							get( 'paginationPosition' ) === 'overlay' &&
							get( 'paginationPlacement' ).startsWith(
								'center '
							) && (
								<Notice
									status="warning"
									isDismissible={ false }
								>
									{ __(
										'The arrows are on the sides too and may cover the pagination. Pick another place, or move the arrows.',
										'designorbital-starter-blocks'
									) }
								</Notice>
							) }
					</>
				) }
			</PanelBody>
		</>
	);
}

/**
 * The arrow and pagination colors, in the Styles tab's Color panel.
 *
 * @param {Object}                 props
 * @param {Object}                 props.settings  Saved settings.
 * @param {(next: Object) => void} props.onChange  Called with new settings.
 * @param {string}                 props.clientId  Block client ID.
 * @param {string}                 props.attribute Attribute holding the settings.
 */
export function SliderColors( {
	settings = {},
	onChange,
	clientId,
	attribute,
} ) {
	const colorSettings = useMultipleOriginColorsAndGradients();

	const item = ( key, label ) => ( {
		label,
		colorValue: settings[ key ] || undefined,
		onColorChange: ( value ) =>
			onChange( withSetting( settings, key, value ?? '' ) ),
		isShownByDefault: true,
		// "Reset all" in the Color panel clears this color too.
		resetAllFilter: ( attributes ) => ( {
			...attributes,
			[ attribute ]: withSetting( attributes[ attribute ], key, '' ),
		} ),
		clearable: true,
	} );

	const items = [
		getSetting( settings, 'arrows' ) &&
			item( 'arrowColor', __( 'Arrow', 'designorbital-starter-blocks' ) ),
		getSetting( settings, 'arrows' ) &&
			item(
				'arrowBackground',
				__( 'Arrow background', 'designorbital-starter-blocks' )
			),
		getSetting( settings, 'pagination' ) !== 'none' &&
			item(
				'paginationColor',
				__( 'Pagination: active', 'designorbital-starter-blocks' )
			),
		getSetting( settings, 'pagination' ) !== 'none' &&
			item(
				'paginationInactiveColor',
				__( 'Pagination: inactive', 'designorbital-starter-blocks' )
			),
	].filter( Boolean );

	if ( ! items.length ) {
		return null;
	}

	return (
		<InspectorControls group="color">
			<ColorGradientSettingsDropdown
				__experimentalIsRenderedInSidebar
				settings={ items }
				panelId={ clientId }
				{ ...colorSettings }
			/>
		</InspectorControls>
	);
}
