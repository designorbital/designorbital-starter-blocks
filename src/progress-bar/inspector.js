/**
 * WordPress Dependencies
 */
/* eslint-disable @wordpress/no-unsafe-wp-apis */
import {
	__experimentalColorGradientControl as ColorGradientControl,
	__experimentalUseMultipleOriginColorsAndGradients as useMultipleOriginColorsAndGradients,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
/* eslint-enable @wordpress/no-unsafe-wp-apis */

import { __ } from '@wordpress/i18n';

/**
 * Internal Dependencies
 */
import { TITLE_TAGS, getMax } from './utils';
import { getLayout } from './layouts';
import OptionalPxRange from './optional-px-range';
/**
 * Add-ons
 */
import * as addon from '@dosb/addons/progress-bar/editor';

/**
 * Inspector
 *
 * Each control shows when the active layout supports it
 * (`layout.supports`). Add-ons can add their own controls.
 * @param {Object} props
 */
const Inspector = ( props ) => {
	// Props
	const { attributes, setAttributes, isPreviewing, onPreview } = props;

	// Attributes
	const {
		progressBarTitleTag,
		progressBarValue,
		progressBarMax,
		progressBarShowValue,
		progressBarSuffix,
		progressBarValuePosition,
		progressBarThickness,
		progressBarRounded,
		progressBarStriped,
		progressBarStripedAnimated,
		progressBarFillColor,
		progressBarFillGradient,
		progressBarTrackColor,
		progressBarValueColor,
		progressBarValueSize,
		progressBarAnimate,
		progressBarDuration,
	} = attributes;

	// Layout Capabilities
	const layout = getLayout( attributes );
	const { supports, labels = {} } = layout;
	const showLabel =
		addon.getProContentOptions?.( attributes ).showLabel ?? true;

	// Theme-aware presets: respects defaultPalette / defaultGradients, so only
	// presets the theme (or user) defines appear — same as core blocks.
	const colorGradientSettings = useMultipleOriginColorsAndGradients();

	// The gradient picker crashes on '' (parses to nothing), so pass
	// undefined when unset. Only layouts with a plain-box fill get it.
	const fillGradientProps = supports.gradient
		? {
				gradientValue: progressBarFillGradient || undefined,
				onGradientChange: ( value ) =>
					setAttributes( { progressBarFillGradient: value || '' } ),
			}
		: {};

	// Interface
	return (
		<InspectorControls>
			<PanelBody
				title={ __(
					'DesignOrbital Progress Bar',
					'designorbital-starter-blocks'
				) }
			>
				{ addon.ProSettingsStart && (
					<addon.ProSettingsStart { ...props } />
				) }
				{ showLabel && (
					<SelectControl
						label={ __(
							'Title Tag',
							'designorbital-starter-blocks'
						) }
						value={ progressBarTitleTag }
						options={ TITLE_TAGS.map( ( tag ) => ( {
							label: tag.toUpperCase(),
							value: tag,
						} ) ) }
						onChange={ ( value ) =>
							setAttributes( { progressBarTitleTag: value } )
						}
						__next40pxDefaultSize={ true }
						__nextHasNoMarginBottom={ true }
					/>
				) }
				<RangeControl
					label={ __( 'Value', 'designorbital-starter-blocks' ) }
					value={ progressBarValue }
					onChange={ ( value ) =>
						setAttributes( { progressBarValue: value ?? 0 } )
					}
					min={ 0 }
					max={ getMax( progressBarMax ) }
					step={ 1 }
					__next40pxDefaultSize={ true }
					__nextHasNoMarginBottom={ true }
				/>
				<TextControl
					type="number"
					min={ 1 }
					label={ __( 'Maximum', 'designorbital-starter-blocks' ) }
					help={ __(
						'The bar is full at this value, e.g. 5 for “3 of 5”.',
						'designorbital-starter-blocks'
					) }
					value={ progressBarMax }
					onChange={ ( value ) =>
						setAttributes( {
							progressBarMax: Math.max(
								1,
								Number( value ) || 100
							),
						} )
					}
					__next40pxDefaultSize={ true }
					__nextHasNoMarginBottom={ true }
				/>
				<ToggleControl
					label={ __( 'Show Value', 'designorbital-starter-blocks' ) }
					checked={ progressBarShowValue }
					onChange={ ( value ) =>
						setAttributes( { progressBarShowValue: value } )
					}
					__nextHasNoMarginBottom={ true }
				/>
				{ progressBarShowValue && (
					<>
						<TextControl
							label={ __(
								'Suffix',
								'designorbital-starter-blocks'
							) }
							value={ progressBarSuffix }
							onChange={ ( value ) =>
								setAttributes( { progressBarSuffix: value } )
							}
							__next40pxDefaultSize={ true }
							__nextHasNoMarginBottom={ true }
						/>
						{ supports.valuePosition && (
							<ToggleGroupControl
								label={ __(
									'Value Position',
									'designorbital-starter-blocks'
								) }
								help={
									progressBarValuePosition === 'inside'
										? __(
												'Increase the Thickness so the value fits inside the bar.',
												'designorbital-starter-blocks'
											)
										: undefined
								}
								value={ progressBarValuePosition }
								onChange={ ( value ) =>
									setAttributes( {
										progressBarValuePosition: value,
									} )
								}
								isBlock
								__nextHasNoMarginBottom={ true }
								__next40pxDefaultSize={ true }
							>
								<ToggleGroupControlOption
									value="top"
									label={ __(
										'Top',
										'designorbital-starter-blocks'
									) }
								/>
								<ToggleGroupControlOption
									value="inside"
									label={ __(
										'Inside',
										'designorbital-starter-blocks'
									) }
								/>
							</ToggleGroupControl>
						) }
					</>
				) }
				{ addon.ProSettingsEnd && (
					<addon.ProSettingsEnd { ...props } />
				) }
			</PanelBody>

			<PanelBody
				title={ __( 'Bar Styles', 'designorbital-starter-blocks' ) }
				initialOpen={ false }
			>
				{ addon.ProBarStylesStart && (
					<addon.ProBarStylesStart { ...props } />
				) }
				{ supports.thickness && (
					<RangeControl
						label={ __(
							'Thickness',
							'designorbital-starter-blocks'
						) }
						value={ progressBarThickness }
						onChange={ ( value ) =>
							setAttributes( { progressBarThickness: value } )
						}
						min={ 1 }
						max={ 50 }
						step={ 1 }
						__next40pxDefaultSize={ true }
						__nextHasNoMarginBottom={ true }
					/>
				) }
				{ addon.ProBarStylesSpacing && (
					<addon.ProBarStylesSpacing { ...props } />
				) }
				{ supports.rounded && (
					<ToggleControl
						label={ __(
							'Rounded',
							'designorbital-starter-blocks'
						) }
						checked={ progressBarRounded }
						onChange={ ( value ) =>
							setAttributes( { progressBarRounded: value } )
						}
						__nextHasNoMarginBottom={ true }
					/>
				) }
				{ supports.stripes && (
					<ToggleControl
						label={ __(
							'Striped',
							'designorbital-starter-blocks'
						) }
						checked={ progressBarStriped }
						onChange={ ( value ) =>
							setAttributes( { progressBarStriped: value } )
						}
						__nextHasNoMarginBottom={ true }
					/>
				) }
				{ supports.stripes && progressBarStriped && (
					<ToggleControl
						label={ __(
							'Animate Stripes',
							'designorbital-starter-blocks'
						) }
						checked={ progressBarStripedAnimated }
						onChange={ ( value ) =>
							setAttributes( {
								progressBarStripedAnimated: value,
							} )
						}
						__nextHasNoMarginBottom={ true }
					/>
				) }
				<ColorGradientControl
					{ ...colorGradientSettings }
					label={ __( 'Fill Color', 'designorbital-starter-blocks' ) }
					colorValue={ progressBarFillColor }
					onColorChange={ ( value ) =>
						setAttributes( { progressBarFillColor: value || '' } )
					}
					{ ...fillGradientProps }
					__experimentalIsRenderedInSidebar
					__nextHasNoMarginBottom={ true }
				/>
				<ColorGradientControl
					{ ...colorGradientSettings }
					label={
						labels.trackColor ||
						__( 'Track Color', 'designorbital-starter-blocks' )
					}
					colorValue={ progressBarTrackColor }
					onColorChange={ ( value ) =>
						setAttributes( { progressBarTrackColor: value || '' } )
					}
					__experimentalIsRenderedInSidebar
					__nextHasNoMarginBottom={ true }
				/>
				{ addon.ProBarStylesColors && (
					<addon.ProBarStylesColors
						{ ...props }
						colorGradientSettings={ colorGradientSettings }
					/>
				) }
			</PanelBody>

			{ progressBarShowValue && (
				<PanelBody
					title={ __(
						'Value Styles',
						'designorbital-starter-blocks'
					) }
					initialOpen={ false }
				>
					<OptionalPxRange
						label={ __(
							'Font Size',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Leave empty to use the default.',
							'designorbital-starter-blocks'
						) }
						value={ progressBarValueSize }
						onChange={ ( value ) =>
							setAttributes( { progressBarValueSize: value } )
						}
						min={ 8 }
						max={ 120 }
					/>
					<ColorGradientControl
						{ ...colorGradientSettings }
						label={ __(
							'Text Color',
							'designorbital-starter-blocks'
						) }
						colorValue={ progressBarValueColor }
						onColorChange={ ( value ) =>
							setAttributes( {
								progressBarValueColor: value || '',
							} )
						}
						__experimentalIsRenderedInSidebar
						__nextHasNoMarginBottom={ true }
					/>
				</PanelBody>
			) }

			<PanelBody
				title={ __( 'Animation', 'designorbital-starter-blocks' ) }
				initialOpen={ false }
			>
				<ToggleControl
					label={ __(
						'Animate On Scroll',
						'designorbital-starter-blocks'
					) }
					help={ __(
						'Fill the bar and count up the value when the block scrolls into view.',
						'designorbital-starter-blocks'
					) }
					checked={ progressBarAnimate }
					onChange={ ( value ) =>
						setAttributes( { progressBarAnimate: value } )
					}
					__nextHasNoMarginBottom={ true }
				/>
				{ progressBarAnimate && (
					<RangeControl
						label={ __(
							'Duration (seconds)',
							'designorbital-starter-blocks'
						) }
						value={ progressBarDuration }
						onChange={ ( value ) =>
							setAttributes( { progressBarDuration: value } )
						}
						min={ 0.5 }
						max={ 5 }
						step={ 0.1 }
						__next40pxDefaultSize={ true }
						__nextHasNoMarginBottom={ true }
					/>
				) }
				{ progressBarAnimate && (
					<ToggleControl
						label={ __(
							'Preview animation',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Plays the fill here in the editor. On the site it plays when the bar scrolls into view. Not saved.',
							'designorbital-starter-blocks'
						) }
						checked={ isPreviewing }
						onChange={ onPreview }
						__nextHasNoMarginBottom={ true }
					/>
				) }
			</PanelBody>
		</InspectorControls>
	);
};

/**
 * Export
 */
export default Inspector;
