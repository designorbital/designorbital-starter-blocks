/**
 * Gives the plugin's block category its small logo in the inserter. PHP can
 * only name a Dashicon, so the image is set here.
 *
 * The slug comes from includes/editor.php: the Pro build would turn the
 * quoted slug into its text domain.
 */

/**
 * WordPress dependencies
 */
import { updateCategory } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import logo from '../design-library/logo.webp';

// A component, not an element: core's Icon would force an element to 24px.
const CategoryLogo = () => (
	<img
		className="dosb-category-logo"
		src={ logo }
		alt=""
		width="18"
		height="18"
	/>
);

if ( window.dosbEditor?.category ) {
	updateCategory( window.dosbEditor.category, { icon: CategoryLogo } );
}
