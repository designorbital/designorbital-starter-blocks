/**
 * Line layout. Must match dosb_progress_bar_line_track() and
 * dosb_progress_bar_line_layout() in includes/progress-bar.php, which build
 * the front end.
 */

/**
 * Line track markup: header (label + value) and the track with its fill.
 * Exported so other layouts built on the line track can reuse it.
 * @param {Object}                                ctx                 Render context from ProgressBar.
 * @param {Object}                                ctx.attributes      Block attributes.
 * @param {?Element}                              ctx.title           Rendered title, or a falsy value.
 * @param {?Element}                              ctx.valueElement    Rendered value, or a falsy value.
 * @param {(a: ?Element, b: ?Element) => Element} ctx.orderPair       Orders two items (label / value).
 * @param {Object}                                ctx.a11yProps       ARIA props for the progressbar.
 * @param {Object}                                options
 * @param {boolean}                               options.valueInside Whether the value may sit inside the fill.
 * @return {Element} Line markup.
 */
export const renderLineTrack = (
	{ attributes, title, valueElement, orderPair, a11yProps },
	{ valueInside = true } = {}
) => {
	const isValueInside =
		valueInside && attributes.progressBarValuePosition === 'inside';
	const headerValue = ! isValueInside && valueElement;
	const hasHeader = title || headerValue;

	return (
		<>
			{ hasHeader && (
				<div className="dosb-progress-bar-header">
					{ orderPair( title, headerValue ) }
				</div>
			) }
			<div className="dosb-progress-bar-track" { ...a11yProps }>
				<div className="dosb-progress-bar-fill">
					{ isValueInside && valueElement }
				</div>
			</div>
		</>
	);
};

/**
 * Line layout definition.
 */
const line = {
	name: 'line',

	// Which shared inspector controls apply to this layout.
	supports: {
		valuePosition: true,
		thickness: true,
		rounded: true,
		stripes: true,
		gradient: true,
	},

	getClasses: ( {
		progressBarShowValue,
		progressBarValuePosition,
		progressBarRounded,
		progressBarStriped,
		progressBarStripedAnimated,
	} ) => ( {
		'dosb-progress-bar-rounded': progressBarRounded,
		'dosb-progress-bar-striped': progressBarStriped,
		'dosb-progress-bar-striped-animated':
			progressBarStriped && progressBarStripedAnimated,
		'dosb-progress-bar-value-inside':
			progressBarShowValue && progressBarValuePosition === 'inside',
	} ),

	getStyle: ( { progressBarThickness, progressBarFillGradient } ) => ( {
		'--dosb-progress-bar-thickness': `${ progressBarThickness ?? 10 }px`,
		...( progressBarFillGradient && {
			'--dosb-progress-bar-fill-gradient': progressBarFillGradient,
		} ),
	} ),

	render: ( ctx ) => renderLineTrack( ctx ),
};

export default line;
