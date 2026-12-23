/**
 * WordPress dependencies
 */
import {
	BlockControls,
	InspectorControls,
	JustifyToolbar,
	getSpacingPresetCssVar,
	useBlockProps,
	store as blockEditorStore,
	/* eslint-disable @wordpress/no-unsafe-wp-apis */
	__experimentalColorGradientSettingsDropdown as ColorGradientSettingsDropdown,
	__experimentalUseMultipleOriginColorsAndGradients as useMultipleOriginColorsAndGradients,
	/* eslint-enable @wordpress/no-unsafe-wp-apis */
} from '@wordpress/block-editor';
import {
	BaseControl,
	Button,
	DateTimePicker,
	Dropdown,
	Flex,
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	TextareaControl,
	ToggleControl,
} from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { date, dateI18n, getDate, getSettings } from '@wordpress/date';
import { useEffect, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import { UNITS, formatValue, getValues } from './time';
import { getDefaultLabels } from './labels';
import './editor.scss';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/countdown/editor';

const DAY_MS = 86400000;
const DATE_FORMAT = 'Y-m-d\\TH:i:s';

const SHOW = {
	days: 'showDays',
	hours: 'showHours',
	minutes: 'showMinutes',
	seconds: 'showSeconds',
};

/**
 * Returns a date some days from now, at midnight in the site's time zone.
 *
 * @param {number} days Days from now.
 * @return {string} Date, as saved.
 */
const daysFromNow = ( days ) =>
	date( 'Y-m-d\\T00:00:00', Date.now() + days * DAY_MS );

/**
 * Re-renders every second.
 *
 * @return {number} Current time in milliseconds.
 */
function useNow() {
	const [ now, setNow ] = useState( Date.now );

	useEffect( () => {
		const timer = setInterval( () => setNow( Date.now() ), 1000 );
		return () => clearInterval( timer );
	}, [] );

	return now;
}

/**
 * The end date picker, with quick choices.
 *
 * @param {Object}              props
 * @param {string}              props.value    Saved date, in the site's time zone.
 * @param {(v: string) => void} props.onChange Called with the new date.
 */
function EndDateControl( { value, onChange } ) {
	const settings = getSettings();
	// Escaped letters, such as \a, are not format characters.
	const is12Hour = /a/i.test( settings.formats.time.replace( /\\./g, '' ) );

	return (
		<BaseControl
			__nextHasNoMarginBottom
			id="dosb-countdown-end"
			label={ __( 'Ends on', 'designorbital-starter-blocks' ) }
			help={ sprintf(
				/* translators: %s: time zone name, such as Europe/London or UTC+2. */
				__(
					'In the site’s time zone (%s), so it ends at the same moment for every visitor.',
					'designorbital-starter-blocks'
				),
				settings.timezone.string ||
					`UTC${ settings.timezone.offsetFormatted ?? settings.timezone.offset }`
			) }
		>
			<Dropdown
				popoverProps={ { placement: 'left-start' } }
				renderToggle={ ( { isOpen, onToggle } ) => (
					<Button
						__next40pxDefaultSize
						id="dosb-countdown-end"
						className="dosb-countdown-end-date"
						variant="secondary"
						aria-expanded={ isOpen }
						onClick={ onToggle }
					>
						{ value
							? dateI18n( settings.formats.datetime, value )
							: __(
									'Pick a date',
									'designorbital-starter-blocks'
								) }
					</Button>
				) }
				renderContent={ () => (
					<DateTimePicker
						currentDate={ value || undefined }
						onChange={ ( next ) =>
							onChange( date( DATE_FORMAT, getDate( next ) ) )
						}
						is12Hour={ is12Hour }
					/>
				) }
			/>
			<Flex justify="flex-start" wrap style={ { marginTop: 8 } }>
				{ [ 1, 7, 30 ].map( ( days ) => (
					<Button
						key={ days }
						size="small"
						variant="tertiary"
						onClick={ () => onChange( daysFromNow( days ) ) }
					>
						{ sprintf(
							/* translators: %d: number of days. */
							__( '+%d days', 'designorbital-starter-blocks' ),
							days
						) }
					</Button>
				) ) }
			</Flex>
		</BaseControl>
	);
}

/**
 * Returns the block gap as a CSS value.
 *
 * @param {string|Object|undefined} gap Saved block gap.
 * @return {string|undefined} CSS value.
 */
const getGap = ( gap ) =>
	getSpacingPresetCssVar(
		typeof gap === 'object' ? ( gap?.left ?? gap?.top ) : gap
	) || undefined;

export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		endDate,
		showLabels,
		labels,
		separator,
		twoDigits,
		justify,
		labelSize,
		labelColor,
		boxColor,
		expiry,
		expiredMessage,
	} = attributes;
	const now = useNow();
	const colorSettings = useMultipleOriginColorsAndGradients();
	const { __unstableMarkNextChangeAsNotPersistent } =
		useDispatch( blockEditorStore );

	// A new block counts down to a week from today.
	useEffect( () => {
		if ( ! endDate && ! addon.hasOwnEnd?.( attributes ) ) {
			__unstableMarkNextChangeAsNotPersistent();
			setAttributes( { endDate: daysFromNow( 7 ) } );
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps -- Only on insert.
	}, [] );

	const units = UNITS.filter( ( unit ) => attributes[ SHOW[ unit ] ] );
	const defaultLabels = getDefaultLabels();
	const end =
		addon.getPreviewEnd?.( attributes, now ) ??
		( endDate ? getDate( endDate ).getTime() : now );
	const values = getValues( end - now, units );

	// Classes and styles an add-on adds to the wrapper.
	const extra = addon.getWrapperProps?.( attributes ) ?? {};

	const blockProps = useBlockProps( {
		className: clsx(
			'dosb-countdown',
			`is-justified-${ justify }`,
			extra.className
		),
		style: {
			...extra.style,
			'--dosb-countdown-gap': getGap(
				attributes.style?.spacing?.blockGap
			),
			'--dosb-countdown-label-size': labelSize
				? `${ labelSize }px`
				: undefined,
			'--dosb-countdown-label-color': labelColor || undefined,
			'--dosb-countdown-box': boxColor || undefined,
		},
	} );

	const expiryOptions = [
		{
			value: 'zero',
			label: __( 'Keep showing zeros', 'designorbital-starter-blocks' ),
		},
		{
			value: 'message',
			label: __( 'Show a message', 'designorbital-starter-blocks' ),
		},
		{
			value: 'hide',
			label: __( 'Hide the countdown', 'designorbital-starter-blocks' ),
		},
		...( addon.EXPIRY_OPTIONS ?? [] ),
	];

	const colorItem = ( key, label ) => ( {
		label,
		colorValue: attributes[ key ] || undefined,
		onColorChange: ( value ) => setAttributes( { [ key ]: value ?? '' } ),
		isShownByDefault: true,
		resetAllFilter: () => ( { [ key ]: '' } ),
		clearable: true,
	} );

	const endControl = (
		<EndDateControl
			value={ endDate }
			onChange={ ( value ) => setAttributes( { endDate: value } ) }
		/>
	);

	return (
		<>
			<BlockControls group="block">
				<JustifyToolbar
					allowedControls={ [ 'left', 'center', 'right' ] }
					value={ justify }
					onChange={ ( value ) =>
						setAttributes( { justify: value ?? 'center' } )
					}
				/>
			</BlockControls>

			<InspectorControls>
				<PanelBody
					title={ __( 'Timer', 'designorbital-starter-blocks' ) }
				>
					{ addon.TimerControls ? (
						<addon.TimerControls
							attributes={ attributes }
							setAttributes={ setAttributes }
							endControl={ endControl }
						/>
					) : (
						endControl
					) }
				</PanelBody>

				<PanelBody
					title={ __( 'Display', 'designorbital-starter-blocks' ) }
				>
					{ UNITS.map( ( unit ) => (
						<ToggleControl
							__nextHasNoMarginBottom
							key={ unit }
							label={ sprintf(
								/* translators: %s: unit name, such as Days. */
								__( 'Show %s', 'designorbital-starter-blocks' ),
								defaultLabels[ unit ]
							) }
							checked={ attributes[ SHOW[ unit ] ] }
							// At least one unit stays on show.
							disabled={
								attributes[ SHOW[ unit ] ] && units.length === 1
							}
							onChange={ ( value ) =>
								setAttributes( { [ SHOW[ unit ] ]: value } )
							}
						/>
					) ) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Two digits (05)',
							'designorbital-starter-blocks'
						) }
						checked={ twoDigits }
						onChange={ ( value ) =>
							setAttributes( { twoDigits: value } )
						}
					/>
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Separator',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Shown between the units, such as a colon. Leave empty for none.',
							'designorbital-starter-blocks'
						) }
						maxLength={ 3 }
						value={ separator }
						onChange={ ( value ) =>
							setAttributes( { separator: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show labels',
							'designorbital-starter-blocks'
						) }
						checked={ showLabels }
						onChange={ ( value ) =>
							setAttributes( { showLabels: value } )
						}
					/>
					{ showLabels && (
						<>
							{ units.map( ( unit ) => (
								<TextControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									key={ unit }
									label={ sprintf(
										/* translators: %s: unit name, such as Days. */
										__(
											'Label: %s',
											'designorbital-starter-blocks'
										),
										defaultLabels[ unit ]
									) }
									placeholder={ defaultLabels[ unit ] }
									value={ labels[ unit ] ?? '' }
									onChange={ ( value ) => {
										const next = { ...labels };
										if ( value ) {
											next[ unit ] = value;
										} else {
											delete next[ unit ];
										}
										setAttributes( { labels: next } );
									} }
								/>
							) ) }
						</>
					) }
				</PanelBody>

				{ /* Lite has only Label size here, so no panel without labels. */ }
				{ ( showLabels || addon.CounterStyleControls ) && (
					<PanelBody
						title={ __(
							'Counter style',
							'designorbital-starter-blocks'
						) }
						initialOpen={ false }
					>
						{ showLabels && (
							<RangeControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ __(
									'Label size (px)',
									'designorbital-starter-blocks'
								) }
								value={ labelSize }
								min={ 8 }
								max={ 48 }
								allowReset
								resetFallbackValue={ undefined }
								onChange={ ( value ) =>
									setAttributes( { labelSize: value } )
								}
							/>
						) }
						{ addon.CounterStyleControls && (
							<addon.CounterStyleControls
								attributes={ attributes }
								setAttributes={ setAttributes }
							/>
						) }
					</PanelBody>
				) }

				<PanelBody
					title={ __(
						'When time runs out',
						'designorbital-starter-blocks'
					) }
				>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Then', 'designorbital-starter-blocks' ) }
						value={ expiry }
						options={ expiryOptions }
						onChange={ ( value ) =>
							setAttributes( { expiry: value } )
						}
					/>
					{ expiry === 'message' && (
						<TextareaControl
							__nextHasNoMarginBottom
							label={ __(
								'Message',
								'designorbital-starter-blocks'
							) }
							value={ expiredMessage }
							onChange={ ( value ) =>
								setAttributes( { expiredMessage: value } )
							}
						/>
					) }
					{ addon.ExpiryControls && (
						<addon.ExpiryControls
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
					) }
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="color">
				<ColorGradientSettingsDropdown
					__experimentalIsRenderedInSidebar
					settings={ [
						colorItem(
							'labelColor',
							__( 'Labels', 'designorbital-starter-blocks' )
						),
						colorItem(
							'boxColor',
							__( 'Boxes', 'designorbital-starter-blocks' )
						),
					] }
					panelId={ clientId }
					{ ...colorSettings }
				/>
			</InspectorControls>

			<div { ...blockProps }>
				<div className="dosb-countdown__units" role="timer">
					{ units.map( ( unit, index ) => (
						<Unit
							key={ unit }
							unit={ unit }
							value={ formatValue( values[ unit ], twoDigits ) }
							label={
								showLabels &&
								( labels[ unit ] || defaultLabels[ unit ] )
							}
							separator={ index > 0 && separator }
						/>
					) ) }
				</div>
				{ addon.EditorAfterUnits && (
					<addon.EditorAfterUnits
						attributes={ attributes }
						clientId={ clientId }
					/>
				) }
			</div>
		</>
	);
}

/**
 * One unit of the preview, with the separator before it.
 *
 * @param {Object}       props
 * @param {string}       props.unit      Unit name.
 * @param {string}       props.value     Formatted value.
 * @param {string|false} props.label     Label, or false for none.
 * @param {string|false} props.separator Separator before the unit, or false.
 */
function Unit( { unit, value, label, separator } ) {
	return (
		<>
			{ separator && (
				<span className="dosb-countdown__separator" aria-hidden="true">
					{ separator }
				</span>
			) }
			<div className="dosb-countdown__unit" data-unit={ unit }>
				<span className="dosb-countdown__number">{ value }</span>
				{ label && (
					<span className="dosb-countdown__label">{ label }</span>
				) }
			</div>
		</>
	);
}
