/**
 * External dependencies
 */
import clsx from 'clsx';

/**
 * Internal Dependencies
 */
import { getLayout } from './layouts';
import * as addon from '@dosb/addons/progress-bar/editor';

/**
 * HTML tags allowed for the title.
 */
export const TITLE_TAGS = [
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'h6',
	'div',
	'span',
	'p',
];

/**
 * Resolve the title tag, falling back to `div` for unknown values.
 * @param {string} tag Stored title tag.
 * @return {string} A safe HTML tag name.
 */
export const getTitleTag = ( tag ) =>
	TITLE_TAGS.includes( tag ) ? tag : 'div';

/**
 * The maximum value: the saved one when above 0, else 100.
 * @param {number} max Saved maximum.
 * @return {number} Maximum.
 */
export const getMax = ( max ) => ( Number( max ) > 0 ? Number( max ) : 100 );

/**
 * The filled share in percent: the value out of the maximum, 0–100. Must
 * match dosb_progress_bar_percent() in includes/progress-bar.php.
 * @param {Object} attributes                  Block attributes.
 * @param {number} attributes.progressBarValue Value.
 * @param {number} attributes.progressBarMax   Maximum.
 * @return {number} Percent between 0 and 100.
 */
export const getPercent = ( { progressBarValue, progressBarMax } ) =>
	Math.min(
		100,
		Math.max(
			0,
			Math.round(
				( ( Number( progressBarValue ) || 0 ) * 100 ) /
					getMax( progressBarMax )
			)
		)
	);

/**
 * The value shown: between 0 and the maximum, as a whole number.
 * @param {number} value Raw value.
 * @param {number} max   Maximum.
 * @return {number} Value.
 */
export const clampValue = ( value, max = 100 ) =>
	Math.min(
		getMax( max ),
		Math.max( 0, Math.round( Number( value ) || 0 ) )
	);

/**
 * Remove HTML tags from a rich text value for use as an accessible label.
 * @param {string} html Rich text HTML string.
 * @return {string} Plain text.
 */
export const stripTags = ( html ) =>
	( html || '' )
		.replace( /<[^>]+>/g, '' )
		.replace( /\s+/g, ' ' )
		.trim();

/**
 * Build the block wrapper classes shared by the editor and saved markup.
 * Layout-specific classes come from the active layout.
 * @param {Object} attributes Block attributes.
 * @return {string} Class names.
 */
export const getProgressBarClasses = ( attributes ) => {
	const layout = getLayout( attributes );
	const { textAlign } = attributes;

	return clsx(
		'dosb-progress-bar',
		`dosb-progress-bar-${ layout.name }`,
		{ [ `has-text-align-${ textAlign }` ]: textAlign },
		layout.getClasses( attributes )
	);
};

/**
 * Build the block wrapper CSS custom properties. Toggleable effects
 * (colors, sizes) are omitted entirely when unset so the stylesheet
 * fallbacks apply. Layout-specific properties come from the active layout.
 * @param {Object} attributes Block attributes.
 * @return {Object} Inline style object.
 */
export const getProgressBarStyle = ( attributes ) => {
	const {
		progressBarFillColor,
		progressBarTrackColor,
		progressBarValueColor,
		progressBarValueSize,
		progressBarAnimate,
		progressBarDuration,
	} = attributes;

	return sortStyle( {
		'--dosb-progress-bar-value': String( getPercent( attributes ) ),
		...( progressBarAnimate && {
			'--dosb-progress-bar-duration': `${ progressBarDuration ?? 1.5 }s`,
		} ),
		...( progressBarFillColor && {
			'--dosb-progress-bar-fill': progressBarFillColor,
		} ),
		...( progressBarTrackColor && {
			'--dosb-progress-bar-track': progressBarTrackColor,
		} ),
		...( progressBarValueColor && {
			'--dosb-progress-bar-value-color': progressBarValueColor,
		} ),
		...( progressBarValueSize && {
			'--dosb-progress-bar-value-size': `${ progressBarValueSize }px`,
		} ),
		...getLayout( attributes ).getStyle( attributes ),
		...addon.getProStyle?.( attributes ),
	} );
};

/**
 * Order of the CSS custom properties in the style attribute. Must match
 * dosb_progress_bar_render() in includes/progress-bar.php. Properties not
 * listed follow in the order they were added.
 */
const STYLE_ORDER = [
	'--dosb-progress-bar-value',
	'--dosb-progress-bar-thickness',
	'--dosb-progress-bar-duration',
	'--dosb-progress-bar-fill',
	'--dosb-progress-bar-fill-gradient',
	'--dosb-progress-bar-track',
	'--dosb-progress-bar-value-color',
	'--dosb-progress-bar-value-size',
];

/**
 * Sort a style object into STYLE_ORDER.
 * @param {Object} style Inline style object.
 * @return {Object} Sorted inline style object.
 */
const sortStyle = ( style ) => {
	const rank = ( key ) =>
		STYLE_ORDER.includes( key )
			? STYLE_ORDER.indexOf( key )
			: STYLE_ORDER.length;
	return Object.fromEntries(
		Object.entries( style ).sort(
			( [ a ], [ b ] ) => rank( a ) - rank( b )
		)
	);
};
