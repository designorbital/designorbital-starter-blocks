/**
 * WordPress dependencies
 */
import {
	BlockContextProvider,
	InspectorControls,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- core's Navigation block adds its extra colours to the Color panel the same way; there is no stable one.
	__experimentalColorGradientSettingsDropdown as ColorGradientSettingsDropdown,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- see above.
	__experimentalUseMultipleOriginColorsAndGradients as useMultipleOriginColorsAndGradients,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- core's Post Template uses the same preview; there is no stable one.
	__experimentalUseBlockPreview as useBlockPreview,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
	withColors,
} from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { memo, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import * as addon from '@dosb/addons/opening-hours/editor';
import { getWeek } from '../shared/opening-hours/days';
import {
	getHoursContext,
	useBlockHours,
} from '../shared/opening-hours/use-hours';
import { DAY_KEYS } from '../shared/opening-hours/status';
import { groupDays, useNow } from '../shared/opening-hours/editor-helpers';
import './editor.scss';

// Other code can change the hours the list shows.
const useListHours = addon.useListHours ?? ( ( hours ) => hours );

// One day: the day's name and its hours, in a row.
const TEMPLATE = [
	[
		'core/group',
		{
			style: { spacing: { blockGap: '0.75em' } },
			layout: {
				type: 'flex',
				flexWrap: 'nowrap',
				justifyContent: 'space-between',
			},
		},
		[
			[ 'designorbital-starter-blocks/day-name' ],
			[ 'designorbital-starter-blocks/day-hours' ],
		],
	],
];

/**
 * The day being edited: its inner blocks.
 *
 * @param {Object} props           Props.
 * @param {string} props.className Item classes.
 * @return {Element} Editable day.
 */
function DayInnerBlocks( { className } ) {
	const innerBlocksProps = useInnerBlocksProps(
		{ className },
		{ template: TEMPLATE, __unstableDisableLayoutClassNames: true }
	);

	return <li { ...innerBlocksProps } />;
}

/**
 * Another day: a preview of the same blocks. Clicking it edits that day.
 *
 * @param {Object}     props           Props.
 * @param {Array}      props.blocks    Inner blocks.
 * @param {string}     props.className Item classes.
 * @param {boolean}    props.isHidden  Whether this is the day being edited.
 * @param {string}     props.label     Accessible name.
 * @param {() => void} props.onSelect  Makes this the day being edited.
 * @return {Element} Day preview.
 */
function DayPreview( { blocks, className, isHidden, label, onSelect } ) {
	const previewProps = useBlockPreview( { blocks, props: { className } } );

	return (
		<li
			{ ...previewProps }
			tabIndex={ 0 }
			// A clickable preview, as in core's Post Template.
			// eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
			role="button"
			aria-label={ label }
			onClick={ onSelect }
			onKeyDown={ ( event ) => {
				if ( event.key === 'Enter' || event.key === ' ' ) {
					event.preventDefault();
					onSelect();
				}
			} }
			hidden={ isHidden }
			style={ { display: isHidden ? 'none' : undefined } }
		/>
	);
}

const MemoDayPreview = memo( DayPreview );

/**
 * Editor view: every day, the selected one editable.
 *
 * @param {Object}                       props                            Props.
 * @param {string}                       props.clientId                   Block client ID.
 * @param {Object}                       props.context                    Block context.
 * @param {Object}                       props.attributes                 Block attributes.
 * @param {(attributes: Object) => void} props.setAttributes              Updates attributes.
 * @param {Object}                       props.todayTextColor             Today's text colour, from withColors.
 * @param {(color: string) => void}      props.setTodayTextColor          Sets it.
 * @param {Object}                       props.todayBackgroundColor       Today's background colour.
 * @param {(color: string) => void}      props.setTodayBackgroundColor    Sets it.
 * @param {string}                       props.__unstableLayoutClassNames Layout classes, as core's Post Template uses them.
 * @return {Element} Block in the editor.
 */
function Edit( {
	clientId,
	context,
	attributes,
	setAttributes,
	todayTextColor,
	setTodayTextColor,
	todayBackgroundColor,
	setTodayBackgroundColor,
	__unstableLayoutClassNames: layoutClassNames,
} ) {
	const { highlightToday, todayBold } = attributes;
	const colorSettings = useMultipleOriginColorsAndGradients();
	const now = useNow();
	const hours = useListHours(
		useBlockHours( getHoursContext( context ) ),
		now
	);
	const [ active, setActive ] = useState( 0 );
	const blocks = useSelect(
		( select ) => select( blockEditorStore ).getBlocks( clientId ),
		[ clientId ]
	);
	const week = getWeek();
	const names = Object.fromEntries(
		week.map( ( day ) => [ day.key, day.name ] )
	);
	const keys = week.map( ( day ) => day.key );
	const groups = context[ 'dosb/groupDays' ]
		? groupDays( hours, keys )
		: keys.map( ( key ) => [ key ] );
	const today = DAY_KEYS[ now.day ];
	const blockProps = useBlockProps( {
		className: [
			'dosb-hours-days',
			layoutClassNames,
			highlightToday && 'has-today-highlight',
			highlightToday && todayBold && 'has-today-bold',
			highlightToday && todayTextColor.color && 'has-today-color',
			highlightToday &&
				todayBackgroundColor.color &&
				'has-today-background',
		]
			.filter( Boolean )
			.join( ' ' ),
		style: highlightToday
			? {
					'--dosb-hours-today-color': todayTextColor.color,
					'--dosb-hours-today-background': todayBackgroundColor.color,
				}
			: undefined,
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Today', 'designorbital-starter-blocks' ) }
				>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Highlight today',
							'designorbital-starter-blocks'
						) }
						help={ __(
							"Today's row stands out. Pick its colours in the Styles tab, under Color.",
							'designorbital-starter-blocks'
						) }
						checked={ highlightToday }
						onChange={ ( value ) =>
							setAttributes( { highlightToday: value } )
						}
					/>
					{ highlightToday && (
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Bold',
								'designorbital-starter-blocks'
							) }
							checked={ todayBold }
							onChange={ ( value ) =>
								setAttributes( { todayBold: value } )
							}
						/>
					) }
				</PanelBody>
			</InspectorControls>
			{ highlightToday && (
				<InspectorControls group="color">
					<ColorGradientSettingsDropdown
						__experimentalIsRenderedInSidebar
						settings={ [
							{
								colorValue: todayTextColor.color,
								label: __(
									'Today text',
									'designorbital-starter-blocks'
								),
								onColorChange: setTodayTextColor,
								resetAllFilter: () => ( {
									todayTextColor: undefined,
									customTodayTextColor: undefined,
								} ),
								clearable: true,
								enableAlpha: true,
							},
							{
								colorValue: todayBackgroundColor.color,
								label: __(
									'Today background',
									'designorbital-starter-blocks'
								),
								onColorChange: setTodayBackgroundColor,
								resetAllFilter: () => ( {
									todayBackgroundColor: undefined,
									customTodayBackgroundColor: undefined,
								} ),
								clearable: true,
								enableAlpha: true,
							},
						] }
						panelId={ clientId }
						{ ...colorSettings }
						gradients={ [] }
						disableCustomGradients
					/>
				</InspectorControls>
			) }
			<ul { ...blockProps }>
				{ groups.map( ( days, index ) => {
					const className =
						'dosb-hours-days__day' +
						( days.includes( today ) ? ' is-today' : '' );
					const isActive =
						index === Math.min( active, groups.length - 1 );

					return (
						<BlockContextProvider
							key={ days.join( '-' ) }
							value={ {
								'dosb/days': days,
								'dosb/slots': hours?.[ days[ 0 ] ] ?? [],
							} }
						>
							{ isActive && (
								<DayInnerBlocks className={ className } />
							) }
							<MemoDayPreview
								blocks={ blocks }
								className={ className }
								isHidden={ isActive }
								label={ sprintf(
									/* translators: %s: day name, such as Monday. */
									__(
										'Edit the design on %s',
										'designorbital-starter-blocks'
									),
									names[ days[ 0 ] ]
								) }
								onSelect={ () => setActive( index ) }
							/>
						</BlockContextProvider>
					);
				} ) }
			</ul>
		</>
	);
}

export default withColors( {
	todayTextColor: 'color',
	todayBackgroundColor: 'color',
} )( Edit );
