<?php
/**
 * Loop Animation: a block keeps moving, for example a badge that floats.
 *
 * Off by default for every block. Without an effect, the block's output is not
 * touched, the stylesheet does not load, and the block follows core.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns the blocks that can have a loop. Must match BLOCKS in
 * src/extensions/loop-animation/index.js.
 *
 * @return string[] Block names.
 */
function dosb_loop_animation_blocks() {
	return array( 'core/group', 'core/column', 'core/image', 'core/button' );
}

/**
 * Registers the attribute on the server.
 *
 * @param array  $args Block type arguments.
 * @param string $name Block name.
 * @return array Block type arguments.
 */
function dosb_loop_animation_attribute( $args, $name ) {
	if ( in_array( $name, dosb_loop_animation_blocks(), true ) ) {
		$args['attributes']['dosbLoopAnimation'] = array( 'type' => 'object' );
	}

	return $args;
}
add_filter( 'register_block_type_args', 'dosb_loop_animation_attribute', 10, 2 );

/**
 * Enqueues one of the extension's stylesheets.
 *
 * @param string $handle Style handle.
 * @param string $file   File name in the extension's build folder.
 */
function dosb_loop_animation_enqueue( $handle, $file ) {
	$folder     = 'build/extensions/loop-animation/';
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
 * Loads the editor's stylesheet inside the canvas, for the preview.
 */
function dosb_loop_animation_canvas_css() {
	if ( is_admin() ) {
		dosb_loop_animation_enqueue( 'dosb-extension-loop-animation', 'index.css' );
	}
}
add_action( 'enqueue_block_assets', 'dosb_loop_animation_canvas_css' );

/**
 * Returns the classes and variables of the saved settings.
 *
 * @param array $settings Saved settings.
 * @return array Array with `classes` (string[]), empty for no loop, and `style` (string).
 */
function dosb_loop_animation_output( $settings ) {
	$output = array(
		'classes' => array(),
		'style'   => '',
	);

	if ( in_array( $settings['type'], array( 'float', 'pulse', 'rotate' ), true ) ) {
		$output['classes'] = array( 'dosb-loop', 'dosb-loop--' . $settings['type'] );
	}

	// Must match the ranges in index.js.
	if ( isset( $settings['duration'] ) && is_numeric( $settings['duration'] ) ) {
		$output['style'] .= '--dosb-loop-duration:' . min( 30, max( 0.5, (float) $settings['duration'] ) ) . 's;';
	}

	if ( isset( $settings['delay'] ) && is_numeric( $settings['delay'] ) ) {
		$output['style'] .= '--dosb-loop-delay:' . min( 10, max( 0, (float) $settings['delay'] ) ) . 's;';
	}

	/**
	 * Filters the classes and variables of a loop.
	 *
	 * @param array $output   Array with `classes` (string[]) and `style` (string).
	 * @param array $settings Saved settings.
	 */
	return apply_filters( 'dosb_loop_animation_output', $output, $settings );
}

/**
 * Adds the loop to the block on the front end.
 *
 * Done here rather than in saved markup, so removing the plugin can never make
 * a block invalid.
 *
 * @param string $content Rendered block.
 * @param array  $block   Parsed block.
 * @return string Rendered block.
 */
function dosb_loop_animation_render( $content, $block ) {
	$settings = isset( $block['attrs']['dosbLoopAnimation'] ) ? $block['attrs']['dosbLoopAnimation'] : array();

	if ( empty( $settings['type'] ) || ! is_string( $settings['type'] ) ) {
		return $content;
	}

	$output = dosb_loop_animation_output( $settings );
	$tags   = new WP_HTML_Tag_Processor( $content );

	if ( ! $output['classes'] || ! $tags->next_tag() ) {
		return $content;
	}

	foreach ( $output['classes'] as $class_name ) {
		$tags->add_class( $class_name );
	}

	if ( '' !== $output['style'] ) {
		$existing = rtrim( trim( (string) $tags->get_attribute( 'style' ) ), ';' );

		$tags->set_attribute( 'style', ( '' === $existing ? '' : $existing . ';' ) . $output['style'] );
	}

	dosb_loop_animation_enqueue( 'dosb-loop-animation', 'style-index.css' );

	return $tags->get_updated_html();
}

// After core's "Enlarge on click" (15), which copies the classes of an Image to
// the enlarged one.
foreach ( dosb_loop_animation_blocks() as $dosb_loop_animation_block ) {
	add_filter( 'render_block_' . $dosb_loop_animation_block, 'dosb_loop_animation_render', 20, 2 );
}
