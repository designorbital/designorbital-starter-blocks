/**
 * Internal Dependencies
 */
import { clampValue, getMax } from './utils';
import { getLayout } from './layouts';
import * as addon from '@dosb/addons/progress-bar/editor';

/**
 * Label and value options without an add-on: the label shows, first.
 */
const DEFAULT_CONTENT_OPTIONS = { showLabel: true, swap: false };

/**
 * Inner progress bar markup shared by the editor and saved content. The
 * title is passed in already rendered (RichText in the editor,
 * RichText.Content or nothing on save). Builds the shared pieces, then the
 * active layout renders them.
 * @param {Object}   props
 * @param {Object}   props.attributes Block attributes.
 * @param {?Element} props.title      Rendered title element, or a falsy value.
 * @param {string}   props.label      Plain-text accessible label.
 * @return {Element} Progress bar markup.
 */
const ProgressBar = ( { attributes, title: titleElement, label } ) => {
	// Attributes
	const { progressBarValue, progressBarShowValue, progressBarSuffix } =
		attributes;

	const { showLabel, swap } =
		addon.getProContentOptions?.( attributes ) ?? DEFAULT_CONTENT_OPTIONS;

	// Derived Values
	const max = getMax( attributes.progressBarMax );
	const value = clampValue( progressBarValue, max );
	const title = showLabel && titleElement;

	const valueElement = progressBarShowValue && (
		<span className="dosb-progress-bar-value">
			<span className="dosb-progress-bar-number">{ value }</span>
			{ progressBarSuffix && (
				<span className="dosb-progress-bar-suffix">
					{ progressBarSuffix }
				</span>
			) }
		</span>
	);

	/**
	 * Render two content items in their natural order, or swapped. The
	 * order changes in the markup (not via CSS reverse) so reading order
	 * always matches the visual order.
	 * @param {?Element} first  Item shown first by default.
	 * @param {?Element} second Item shown second by default.
	 * @return {Element} Ordered items.
	 */
	const orderPair = ( first, second ) =>
		swap ? (
			<>
				{ second }
				{ first }
			</>
		) : (
			<>
				{ first }
				{ second }
			</>
		);

	const a11yProps = {
		role: 'progressbar',
		'aria-valuemin': 0,
		'aria-valuemax': max,
		'aria-valuenow': value,
		...( showLabel && label && { 'aria-label': label } ),
	};

	return getLayout( attributes ).render( {
		attributes,
		title,
		valueElement,
		orderPair,
		a11yProps,
	} );
};

/**
 * Export
 */
export default ProgressBar;
