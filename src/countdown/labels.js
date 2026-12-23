/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Returns the default unit labels. Must match dosb_countdown_default_labels()
 * in includes/countdown.php.
 *
 * @return {Object<string, string>} Labels, keyed by unit.
 */
export const getDefaultLabels = () => ( {
	days: __( 'Days', 'designorbital-starter-blocks' ),
	hours: __( 'Hours', 'designorbital-starter-blocks' ),
	minutes: __( 'Minutes', 'designorbital-starter-blocks' ),
	seconds: __( 'Seconds', 'designorbital-starter-blocks' ),
} );
