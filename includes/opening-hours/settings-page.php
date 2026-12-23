<?php
/**
 * Settings → Opening Hours: the same hours editor as the block sidebar, for
 * changing the hours without opening the block editor.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Adds the page under Settings.
 */
function dosb_add_hours_page() {
	if ( ! dosb_hours_in_use() ) {
		return;
	}

	// The standalone Opening Hours plugin has a page with the same name, and
	// hours of its own.
	$title = defined( 'DOOH_VERSION' )
		? __( 'Opening Hours (Starter Blocks)', 'designorbital-starter-blocks' )
		: __( 'Opening Hours', 'designorbital-starter-blocks' );

	$hook = add_options_page(
		$title,
		$title,
		'manage_options',
		'dosb-opening-hours',
		'dosb_render_hours_page'
	);

	add_action( 'admin_print_scripts-' . $hook, 'dosb_enqueue_hours_page' );
}
add_action( 'admin_menu', 'dosb_add_hours_page' );

/**
 * Prints the page; the hours editor is drawn into it by build/opening-hours-settings/index.js.
 */
function dosb_render_hours_page() {
	printf(
		'<div class="wrap"><h1>%1$s</h1><div id="dosb-hours-settings"></div></div>',
		esc_html__( 'Opening Hours', 'designorbital-starter-blocks' )
	);
}

/**
 * Enqueues the page's script and styles.
 */
function dosb_enqueue_hours_page() {
	$asset_file = DOSB_DIR . 'build/opening-hours-settings/index.asset.php';

	if ( ! file_exists( $asset_file ) ) {
		return;
	}

	$asset = require $asset_file;

	wp_enqueue_script(
		'dosb-hours-settings',
		plugin_dir_url( DOSB_FILE ) . 'build/opening-hours-settings/index.js',
		$asset['dependencies'],
		$asset['version'],
		true
	);
	wp_enqueue_style(
		'dosb-hours-settings',
		plugin_dir_url( DOSB_FILE ) . 'build/opening-hours-settings/index.css',
		array( 'wp-components' ),
		$asset['version']
	);
	wp_set_script_translations( 'dosb-hours-settings', 'designorbital-starter-blocks' );
	wp_add_inline_script(
		'dosb-hours-settings',
		'window.dosbHours = ' . wp_json_encode( dosb_get_hours_editor_data() ) . ';',
		'before'
	);
}
