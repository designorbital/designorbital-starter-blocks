/**
 * Add-ons
 */
import * as addon from '@dosb/addons/slider/icons';

const LINE = {
	fill: 'none',
	stroke: 'currentColor',
	strokeLinecap: 'round',
	strokeLinejoin: 'round',
};

/**
 * Arrow icons, pointing to the next slide. Must match dosb_slider_arrow_svg()
 * in includes/slider.php; add-ons can add their own.
 */
const PATHS = {
	chevron: <path d="M9 5l7 7-7 7" strokeWidth="2" { ...LINE } />,
	...addon.PATHS,
};

/**
 * One arrow icon.
 *
 * @param {Object} props
 * @param {string} props.icon Icon name.
 */
export function ArrowIcon( { icon } ) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			aria-hidden="true"
			focusable="false"
		>
			{ PATHS[ icon ] ?? PATHS.chevron }
		</svg>
	);
}
