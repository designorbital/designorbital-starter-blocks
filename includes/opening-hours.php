<?php
/**
 * The Opening Hours blocks: the site's hours, the open/closed status, the
 * ready designs and Settings → Opening Hours.
 *
 * The designs, the settings page and the editor data are added only while the
 * Opening Hours or the Open Status block is switched on.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once DOSB_DIR . 'includes/opening-hours/hours.php';
require_once DOSB_DIR . 'includes/opening-hours/status.php';

/**
 * Whether one of the blocks that show the hours is switched on.
 *
 * @return bool Whether the hours are in use.
 */
function dosb_hours_in_use() {
	return (bool) array_diff(
		array( 'designorbital-starter-blocks/opening-hours', 'designorbital-starter-blocks/open-status' ),
		dosb_get_disabled_blocks()
	);
}

require_once DOSB_DIR . 'includes/opening-hours/patterns.php';
require_once DOSB_DIR . 'includes/opening-hours/settings-page.php';

/**
 * Returns the data the blocks need in the editor.
 *
 * The hours are also given here because users who may not change site
 * settings cannot read them from the REST API, but still see the blocks.
 *
 * @return array Editor data.
 */
function dosb_get_hours_editor_data() {
	$data = array(
		'hours'    => dosb_get_hours(),
		'maxSlots' => DOSB_MAX_SLOTS,
		'settings' => admin_url( 'options-general.php' ),
		'timezone' => wp_timezone_string(),
		'tzName'   => (string) get_option( 'timezone_string', '' ),
		'offset'   => (float) get_option( 'gmt_offset', 0 ),
	);

	/**
	 * Filters the data the Opening Hours blocks get in the editor.
	 *
	 * @param array $data Editor data.
	 */
	return apply_filters( 'dosb_hours_editor_data', $data );
}

/**
 * Gives the blocks their data, beside the plugin's editor script.
 */
function dosb_add_hours_editor_data() {
	if ( dosb_hours_in_use() ) {
		wp_add_inline_script( 'dosb-editor', 'window.dosbHours = ' . wp_json_encode( dosb_get_hours_editor_data() ) . ';', 'before' );
	}
}
add_action( 'enqueue_block_editor_assets', 'dosb_add_hours_editor_data', 20 );
