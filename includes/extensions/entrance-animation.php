<?php
/**
 * Entrance Animation: a block fades, slides or zooms in once, when it comes
 * into view.
 *
 * Off by default for every block. Without an effect, the block's output is not
 * touched, no style or script loads, and the block follows core.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns the blocks that can have an entrance. Must match BLOCKS in
 * src/extensions/entrance-animation/index.js.
 *
 * @return string[] Block names.
 */
function dosb_entrance_animation_blocks() {
	$blocks = array(
		'core/group',
		'core/columns',
		'core/column',
		'core/cover',
		'core/image',
		'core/post-featured-image',
		'core/heading',
		'core/paragraph',
		'core/buttons',
		'core/media-text',
	);

	/**
	 * Filters the blocks that can have an entrance.
	 *
	 * @param string[] $blocks Block names.
	 */
	return (array) apply_filters( 'dosb_entrance_animation_blocks', $blocks );
}

/**
 * Registers the attribute on the server.
 *
 * @param array  $args Block type arguments.
 * @param string $name Block name.
 * @return array Block type arguments.
 */
function dosb_entrance_animation_attribute( $args, $name ) {
	if ( in_array( $name, dosb_entrance_animation_blocks(), true ) ) {
		$args['attributes']['dosbEntranceAnimation'] = array( 'type' => 'object' );
	}

	return $args;
}
add_filter( 'register_block_type_args', 'dosb_entrance_animation_attribute', 10, 2 );

/**
 * Enqueues one of the extension's stylesheets.
 *
 * @param string $handle Style handle.
 * @param string $file   File name in the extension's build folder.
 */
function dosb_entrance_animation_enqueue_style( $handle, $file ) {
	$folder     = 'build/extensions/entrance-animation/';
	$asset_file = DOSB_DIR . $folder . 'index.asset.php';

	if ( ! file_exists( $asset_file ) ) {
		return;
	}

	$asset = require $asset_file;

	wp_enqueue_style( $handle, plugin_dir_url( DOSB_FILE ) . $folder . $file, array(), $asset['version'] );

	// Small enough for WordPress to print it in the page instead of linking it.
	wp_style_add_data( $handle, 'path', DOSB_DIR . $folder . $file );
}

/**
 * Loads the editor's stylesheet inside the canvas, for "Play preview". The
 * site's stylesheet stays out, so no block is ever hidden there.
 */
function dosb_entrance_animation_canvas_css() {
	if ( is_admin() ) {
		dosb_entrance_animation_enqueue_style( 'dosb-extension-entrance-animation', 'index.css' );
	}
}
add_action( 'enqueue_block_assets', 'dosb_entrance_animation_canvas_css' );

/**
 * Enqueues the front-end style and script.
 *
 * @return bool Whether the script exists. Without it, blocks are left alone.
 */
function dosb_entrance_animation_enqueue() {
	$folder     = 'build/extensions/entrance-animation/';
	$asset_file = DOSB_DIR . $folder . 'view.asset.php';

	if ( ! file_exists( $asset_file ) ) {
		return false;
	}

	$asset = require $asset_file;

	dosb_entrance_animation_enqueue_style( 'dosb-entrance-animation', 'style-index.css' );
	wp_enqueue_script_module( 'dosb-entrance-animation', plugin_dir_url( DOSB_FILE ) . $folder . 'view.js', $asset['dependencies'], $asset['version'] );

	return true;
}

/**
 * Returns the classes and variables of the saved settings.
 *
 * @param array  $settings   Saved settings.
 * @param string $block_name Block name.
 * @return array Array with `classes` (string[]), empty for no entrance, and `style` (string).
 */
function dosb_entrance_animation_output( $settings, $block_name ) {
	$effects = array( 'fade', 'fade-up', 'fade-down', 'fade-left', 'fade-right', 'zoom-in' );
	$output  = array(
		'classes' => array(),
		'style'   => '',
	);

	if ( in_array( $settings['type'], $effects, true ) ) {
		$output['classes'] = array( 'dosb-entrance', 'dosb-entrance--' . $settings['type'] );
	}

	// Must match the ranges in index.js.
	if ( isset( $settings['duration'] ) && is_numeric( $settings['duration'] ) ) {
		$output['style'] .= '--dosb-entrance-duration:' . min( 3000, max( 100, (int) $settings['duration'] ) ) . 'ms;';
	}

	if ( isset( $settings['delay'] ) && is_numeric( $settings['delay'] ) ) {
		$output['style'] .= '--dosb-entrance-delay:' . min( 3000, max( 0, (int) $settings['delay'] ) ) . 'ms;';
	}

	/**
	 * Filters the classes and variables of an entrance.
	 *
	 * @param array  $output     Array with `classes` (string[]) and `style` (string).
	 * @param array  $settings   Saved settings.
	 * @param string $block_name Block name.
	 */
	return apply_filters( 'dosb_entrance_animation_output', $output, $settings, $block_name );
}

/**
 * Adds the entrance to the block on the front end.
 *
 * Done here rather than in saved markup, so removing the plugin can never make
 * a block invalid.
 *
 * @param string $content Rendered block.
 * @param array  $block   Parsed block.
 * @return string Rendered block.
 */
function dosb_entrance_animation_render( $content, $block ) {
	$settings = isset( $block['attrs']['dosbEntranceAnimation'] ) ? $block['attrs']['dosbEntranceAnimation'] : array();

	if ( empty( $settings['type'] ) || ! is_string( $settings['type'] ) ) {
		return $content;
	}

	/**
	 * Filters whether a block shows its entrance.
	 *
	 * @param bool  $show  Whether it shows.
	 * @param array $block Parsed block.
	 */
	if ( ! apply_filters( 'dosb_entrance_animation_show', true, $block ) ) {
		return $content;
	}

	$output = dosb_entrance_animation_output( $settings, $block['blockName'] );
	$tags   = new WP_HTML_Tag_Processor( $content );

	if ( ! $output['classes'] || ! $tags->next_tag() || ! dosb_entrance_animation_enqueue() ) {
		return $content;
	}

	foreach ( $output['classes'] as $class_name ) {
		$tags->add_class( $class_name );
	}

	if ( '' !== $output['style'] ) {
		$existing = rtrim( trim( (string) $tags->get_attribute( 'style' ) ), ';' );

		$tags->set_attribute( 'style', ( '' === $existing ? '' : $existing . ';' ) . $output['style'] );
	}

	return $tags->get_updated_html();
}

// After core's "Enlarge on click" (15), which copies the classes of an Image to
// the enlarged one.
foreach ( dosb_entrance_animation_blocks() as $dosb_entrance_animation_block ) {
	add_filter( 'render_block_' . $dosb_entrance_animation_block, 'dosb_entrance_animation_render', 20, 2 );
}
