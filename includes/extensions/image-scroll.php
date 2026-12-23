<?php
/**
 * Image Scroll: shows the top of a tall image, such as a full-page screenshot,
 * and scrolls to its bottom when visitors hover over it.
 *
 * Off by default for every block. Switched off, the block's output is not
 * touched, the stylesheet does not load, and the block follows core.
 *
 * The frame is the image's own aspect ratio (4:3 when none is set). The image
 * fills it and its position moves from top to bottom, so the corners, border
 * and mask stay. On touch screens, and for visitors who ask for less motion,
 * the frame becomes a box they scroll themselves.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Seconds the image takes to move by one frame height. Must match
 * SECONDS_PER_FRAME in src/extensions/image-scroll/index.js.
 */
const DOSB_IMAGE_SCROLL_SECONDS = 1.5;

/**
 * Registers the attribute on the server.
 *
 * @param array  $args Block type arguments.
 * @param string $name Block name.
 * @return array Block type arguments.
 */
function dosb_image_scroll_attribute( $args, $name ) {
	if ( 'core/image' === $name ) {
		$args['attributes']['dosbImageScroll'] = array( 'type' => 'object' );
	}

	return $args;
}
add_filter( 'register_block_type_args', 'dosb_image_scroll_attribute', 10, 2 );

/**
 * Enqueues one of the extension's stylesheets.
 *
 * @param string $handle Style handle.
 * @param string $file   File name in the extension's build folder.
 */
function dosb_image_scroll_enqueue( $handle, $file ) {
	$folder     = 'build/extensions/image-scroll/';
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
 * Loads the editor's stylesheet inside the canvas, where it shows the frame.
 */
function dosb_image_scroll_canvas_css() {
	if ( is_admin() ) {
		dosb_image_scroll_enqueue( 'dosb-extension-image-scroll', 'index.css' );
	}
}
add_action( 'enqueue_block_assets', 'dosb_image_scroll_canvas_css' );

/**
 * Turns an aspect ratio such as "4/3", "16 / 9" or "1" into width / height.
 *
 * @param mixed $ratio Saved aspect ratio.
 * @return float Width divided by height, or 0 when it is not a ratio.
 */
function dosb_image_scroll_ratio( $ratio ) {
	if ( ! is_string( $ratio ) || ! preg_match( '#^\s*(\d+(?:\.\d+)?)\s*(?:/\s*(\d+(?:\.\d+)?)\s*)?$#', $ratio, $parts ) ) {
		return 0.0;
	}

	$height = isset( $parts[2] ) ? (float) $parts[2] : 1.0;

	return $height > 0 ? (float) $parts[1] / $height : 0.0;
}

/**
 * Returns how long the image takes to scroll down. Must match getDuration() in
 * src/extensions/image-scroll/index.js.
 *
 * @param float $image_ratio Width / height of the picture, 0 when unknown.
 * @param float $frame_ratio Width / height of the frame.
 * @param float $seconds     Time to move by one frame height, in seconds.
 * @return float Seconds.
 */
function dosb_image_scroll_duration( $image_ratio, $frame_ratio, $seconds ) {
	// A picture of unknown size counts as four frames tall.
	$frames = $image_ratio > 0 ? $frame_ratio / $image_ratio - 1 : 3;

	return round( max( 1, $frames * $seconds ), 2 );
}

/**
 * Adds the frame and the scroll to the image on the front end.
 *
 * Done here rather than in saved markup, so removing the plugin can never make
 * a block invalid.
 *
 * @param string $content Rendered block.
 * @param array  $block   Parsed block.
 * @return string Rendered block.
 */
function dosb_image_scroll_render( $content, $block ) {
	$attrs    = $block['attrs'];
	$settings = isset( $attrs['dosbImageScroll'] ) && is_array( $attrs['dosbImageScroll'] ) ? $attrs['dosbImageScroll'] : array();

	if ( empty( $settings['enabled'] ) ) {
		return $content;
	}

	$tags = new WP_HTML_Tag_Processor( $content );

	if ( ! $tags->next_tag( 'figure' ) ) {
		return $content;
	}

	$classes = array( 'dosb-image-scroll' );
	$frame   = isset( $attrs['aspectRatio'] ) ? dosb_image_scroll_ratio( $attrs['aspectRatio'] ) : 0.0;

	// The smallest screen's ratio of Responsive Aspect Ratio, for the frame
	// that touch screens scroll; the image itself keeps every size's ratio.
	if ( ! $frame && isset( $attrs['dosbAspectRatio']['base'] ) ) {
		$frame = dosb_image_scroll_ratio( $attrs['dosbAspectRatio']['base'] );
	}

	if ( ! $frame && empty( $attrs['dosbAspectRatio'] ) ) {
		$classes[] = 'dosb-image-scroll--frame';
	}

	$frame = $frame ? $frame : 4 / 3;
	$image = 0.0;

	if ( ! empty( $attrs['id'] ) && is_numeric( $attrs['id'] ) ) {
		$meta = wp_get_attachment_metadata( (int) $attrs['id'] );

		if ( ! empty( $meta['width'] ) && ! empty( $meta['height'] ) ) {
			$image = (float) $meta['width'] / (float) $meta['height'];
		}
	}

	$output = array(
		'classes' => $classes,
		'seconds' => DOSB_IMAGE_SCROLL_SECONDS,
	);

	/**
	 * Filters the classes and speed of a scrolling image. Other code can add
	 * its own.
	 *
	 * @param array $output   Array with `classes` (string[]) and `seconds` (seconds per frame height).
	 * @param array $settings Saved settings.
	 */
	$output  = apply_filters( 'dosb_image_scroll_output', $output, $settings );
	$seconds = is_numeric( $output['seconds'] ) ? (float) $output['seconds'] : DOSB_IMAGE_SCROLL_SECONDS;

	$style = sprintf(
		'--dosb-image-scroll-frame:%1$s;--dosb-image-scroll-duration:%2$ss;',
		round( $frame, 4 ),
		dosb_image_scroll_duration( $image, $frame, $seconds )
	);

	// The picture's own shape, for touch screens. A lazy image gets
	// sizes="auto" from WordPress, and browsers then size it only from its
	// aspect ratio (otherwise from a 3000 x 1500 placeholder), never from the
	// picture itself.
	if ( $image > 0 ) {
		$style .= sprintf( '--dosb-image-scroll-image:%s;', round( $image, 6 ) );
	}

	$existing = rtrim( trim( (string) $tags->get_attribute( 'style' ) ), ';' );

	foreach ( $output['classes'] as $class ) {
		$tags->add_class( sanitize_html_class( $class ) );
	}

	$tags->set_attribute( 'style', ( '' === $existing ? '' : $existing . ';' ) . $style );

	dosb_image_scroll_enqueue( 'dosb-image-scroll', 'style-index.css' );

	return $tags->get_updated_html();
}

// After core's "Enlarge on click" (15), which copies the classes of an Image to
// the enlarged one: that one shows the whole picture.
add_filter( 'render_block_core/image', 'dosb_image_scroll_render', 20, 2 );
