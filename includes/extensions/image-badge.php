<?php
/**
 * Image Badge: a short text on a corner of an Image, such as "Before".
 *
 * Off by default for every image. Without a text, the block's output is not
 * touched, the stylesheet does not load, and the block follows core.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the attribute on the server.
 *
 * @param array  $args Block type arguments.
 * @param string $name Block name.
 * @return array Block type arguments.
 */
function dosb_image_badge_attribute( $args, $name ) {
	if ( 'core/image' === $name ) {
		$args['attributes']['dosbImageBadge'] = array( 'type' => 'object' );
	}

	return $args;
}
add_filter( 'register_block_type_args', 'dosb_image_badge_attribute', 10, 2 );

/**
 * Enqueues one of the extension's stylesheets.
 *
 * @param string $handle Style handle.
 * @param string $file   File name in the extension's build folder.
 */
function dosb_image_badge_enqueue( $handle, $file ) {
	$folder     = 'build/extensions/image-badge/';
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
 * Loads the editor's stylesheet inside the canvas, where it shows the badge.
 */
function dosb_image_badge_canvas_css() {
	if ( is_admin() ) {
		dosb_image_badge_enqueue( 'dosb-extension-image-badge', 'index.css' );
	}
}
add_action( 'enqueue_block_assets', 'dosb_image_badge_canvas_css' );

/**
 * Adds the badge to the image on the front end.
 *
 * Done here rather than in saved markup, so removing the plugin can never make
 * a block invalid. The badge sits in an empty holder right after the picture,
 * so a bottom badge stays on the picture when the image has a caption.
 *
 * @param string $content Rendered block.
 * @param array  $block   Parsed block.
 * @return string Rendered block.
 */
function dosb_image_badge_render( $content, $block ) {
	$settings = isset( $block['attrs']['dosbImageBadge'] ) ? $block['attrs']['dosbImageBadge'] : array();
	$text     = isset( $settings['text'] ) && is_string( $settings['text'] ) ? trim( $settings['text'] ) : '';

	if ( '' === $text ) {
		return $content;
	}

	$tags = new WP_HTML_Tag_Processor( $content );

	if ( ! $tags->next_tag( 'figure' ) ) {
		return $content;
	}

	$tags->add_class( 'dosb-has-image-badge' );
	$content = $tags->get_updated_html();

	// Both tags are written by core: the same text in an attribute is escaped.
	$offset = strpos( $content, '<figcaption' );
	$offset = false === $offset ? strrpos( $content, '</figure>' ) : $offset;

	if ( false === $offset ) {
		return $content;
	}

	$position = isset( $settings['position'] ) ? $settings['position'] : '';
	$position = in_array( $position, array( 'top-right', 'bottom-left', 'bottom-right' ), true ) ? $position : 'top-left';
	$style    = '';

	foreach ( array(
		'background' => '--dosb-image-badge-background',
		'color'      => '--dosb-image-badge-color',
	) as $key => $property ) {
		$color = dosb_get_css_color( isset( $settings[ $key ] ) ? $settings[ $key ] : '' );

		if ( '' !== $color ) {
			$style .= $property . ':' . $color . ';';
		}
	}

	if ( isset( $settings['radius'] ) && is_numeric( $settings['radius'] ) ) {
		$style .= '--dosb-image-badge-radius:' . min( 50, max( 0, (int) $settings['radius'] ) ) . 'px;';
	}

	$badge = sprintf(
		'<span class="dosb-image-badge__holder"><span class="dosb-image-badge is-%1$s"%2$s>%3$s</span></span>',
		esc_attr( $position ),
		'' === $style ? '' : ' style="' . esc_attr( $style ) . '"',
		esc_html( $text )
	);

	dosb_image_badge_enqueue( 'dosb-image-badge', 'style-index.css' );

	return substr_replace( $content, $badge, $offset, 0 );
}

// After core's "Enlarge on click" (15) and the other image extensions (20).
add_filter( 'render_block_core/image', 'dosb_image_badge_render', 25, 2 );
