<?php
/**
 * Image Mask: shows an Image or Featured Image in a shape, such as an arch.
 *
 * Off by default for every block. Without a shape, the block's output is not
 * touched, the stylesheet does not load, and the block follows core.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns the shapes, for the site and the editor. The slugs are saved in
 * blocks: never rename one.
 *
 * @return array[] Arrays with `label`, `width`, `height` and `path` (SVG), keyed by slug.
 */
function dosb_image_mask_shapes() {
	return array(
		'arch'        => array(
			'label'  => __( 'Arch', 'designorbital-starter-blocks' ),
			'width'  => 300,
			'height' => 400,
			'path'   => 'M0 400V150A150 150 0 0 1 300 150V400Z',
		),
		'circle'      => array(
			'label'  => __( 'Circle', 'designorbital-starter-blocks' ),
			'width'  => 400,
			'height' => 400,
			'path'   => 'M0 200A200 200 0 0 1 400 200A200 200 0 0 1 0 200Z',
		),
		'soft-square' => array(
			'label'  => __( 'Soft Square', 'designorbital-starter-blocks' ),
			'width'  => 400,
			'height' => 400,
			'path'   => 'M0 200C0 40 40 0 200 0S400 40 400 200 360 400 200 400 0 360 0 200Z',
		),
		'hexagon'     => array(
			'label'  => __( 'Hexagon', 'designorbital-starter-blocks' ),
			'width'  => 346,
			'height' => 400,
			'path'   => 'M173 0L346 100V300L173 400L0 300V100Z',
		),
		'diamond'     => array(
			'label'  => __( 'Diamond', 'designorbital-starter-blocks' ),
			'width'  => 400,
			'height' => 400,
			'path'   => 'M200 0L400 200L200 400L0 200Z',
		),
		'blob-1'      => array(
			'label'  => __( 'Blob 1', 'designorbital-starter-blocks' ),
			'width'  => 400,
			'height' => 377,
			'path'   => 'M399.9 189.1C401.2 226 384 262.1 359.9 288.1C335.8 314.1 307.1 331.5 278.9 345.9C250.7 360.3 221 372.5 188.4 376.2C155.7 379.9 120.7 372.9 92.9 354.4C65.2 335.8 46 307.4 33.3 278.6C20.5 249.9 11.9 221 5.5 189.1C0.9 157.2 -3.6 120.2 8.3 85.2C20.3 50.2 48.4 19.9 83.4 7.4C118.5 -5.1 157.4 0.4 188.4 11.8C219.3 23.1 243.4 37.1 269.4 48.7C295.4 60.3 325.3 72 351.9 94.7C378.5 117.4 398.7 152.2 399.9 189.1Z',
		),
		'blob-2'      => array(
			'label'  => __( 'Blob 2', 'designorbital-starter-blocks' ),
			'width'  => 400,
			'height' => 331,
			'path'   => 'M399.7 168.2C397.3 202.9 379.3 235.5 354 256.3C328.6 277.2 298.2 286 272.9 292C247.5 298 226.7 303.9 201.4 313.2C176.1 322.5 143.7 333.5 107.8 330.3C72 327.1 35.1 307.4 15.9 275.3C-3.3 243.3 -3.6 201.8 9.3 168.2C22.2 134.7 45.4 109.7 66.2 90.2C87 70.8 105.8 54.7 126.8 39.1C147.9 23.5 172.6 9.3 201.4 3.2C230.2 -2.8 262.2 0.2 291.9 11.6C321.5 23.3 349.2 43.8 369.5 71.2C389.8 98.6 402.1 133.6 399.7 168.2Z',
		),
		'blob-3'      => array(
			'label'  => __( 'Blob 3', 'designorbital-starter-blocks' ),
			'width'  => 343,
			'height' => 400,
			'path'   => 'M341.1 193.4C336.9 222.4 325.3 248.3 312.1 272.5C298.8 296.7 284.9 321.7 263.8 347.1C242.7 372.5 211.1 396.1 175.1 399.5C139.1 402.9 103.1 384.4 80.1 357.9C57.1 331.5 44.9 301.9 32.1 276C19.4 250 5.3 223.8 1.2 193.4C-3 163.1 6 130.9 24.2 106.3C42.5 81.8 66.2 64 90.4 46.6C114.5 29.2 141.9 10.9 175.1 3.4C208.3 -4.2 245.6 2.2 274 22.1C302.5 41.9 321.4 72.4 332 102.9C342.5 133.3 345.4 164.5 341.1 193.4Z',
		),
	);
}

/**
 * Registers the attribute on the server.
 *
 * @param array  $args Block type arguments.
 * @param string $name Block name.
 * @return array Block type arguments.
 */
function dosb_image_mask_attribute( $args, $name ) {
	if ( in_array( $name, array( 'core/image', 'core/post-featured-image' ), true ) ) {
		$args['attributes']['dosbImageMask'] = array( 'type' => 'object' );
	}

	return $args;
}
add_filter( 'register_block_type_args', 'dosb_image_mask_attribute', 10, 2 );

/**
 * Enqueues one of the extension's stylesheets.
 *
 * @param string $handle Style handle.
 * @param string $file   File name in the extension's build folder.
 */
function dosb_image_mask_enqueue( $handle, $file ) {
	$folder     = 'build/extensions/image-mask/';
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
 * Loads the editor's stylesheet inside the canvas, where it shows the shape.
 */
function dosb_image_mask_canvas_css() {
	if ( is_admin() ) {
		dosb_image_mask_enqueue( 'dosb-extension-image-mask', 'index.css' );
	}
}
add_action( 'enqueue_block_assets', 'dosb_image_mask_canvas_css' );

/**
 * Passes the shapes to the editor script.
 */
function dosb_image_mask_editor_data() {
	$shapes = array();

	foreach ( dosb_image_mask_shapes() as $slug => $shape ) {
		$shapes[] = array_merge( array( 'slug' => $slug ), $shape );
	}

	wp_add_inline_script( 'dosb-extension-image-mask', 'window.dosbImageMaskShapes = ' . wp_json_encode( $shapes ) . ';', 'before' );
}
add_action( 'enqueue_block_editor_assets', 'dosb_image_mask_editor_data', 20 );

/**
 * Returns the address of the saved shape. Must match getShapeUrl() in
 * src/extensions/image-mask/index.js.
 *
 * @param array $settings Saved settings.
 * @return string Address for CSS, or an empty string.
 */
function dosb_image_mask_url( $settings ) {
	$shapes = dosb_image_mask_shapes();
	$url    = '';

	if ( isset( $shapes[ $settings['shape'] ] ) ) {
		$shape = $shapes[ $settings['shape'] ];

		// The size keeps the shape's proportions; without preserveAspectRatio it
		// could not be stretched.
		$url = 'data:image/svg+xml,' . rawurlencode(
			sprintf(
				'<svg xmlns="http://www.w3.org/2000/svg" width="%1$d" height="%2$d" viewBox="0 0 %1$d %2$d" preserveAspectRatio="none"><path d="%3$s"/></svg>',
				$shape['width'],
				$shape['height'],
				$shape['path']
			)
		);
	}

	/**
	 * Filters the address of an image's shape.
	 *
	 * @param string $url      Address for CSS, or an empty string for no mask.
	 * @param array  $settings Saved settings.
	 */
	return (string) apply_filters( 'dosb_image_mask_url', $url, $settings );
}

/**
 * Adds the shape to the image on the front end.
 *
 * Done here rather than in saved markup, so removing the plugin can never make
 * a block invalid.
 *
 * @param string $content Rendered block.
 * @param array  $block   Parsed block.
 * @return string Rendered block.
 */
function dosb_image_mask_render( $content, $block ) {
	$settings = isset( $block['attrs']['dosbImageMask'] ) ? $block['attrs']['dosbImageMask'] : array();

	if ( empty( $settings['shape'] ) || ! is_string( $settings['shape'] ) ) {
		return $content;
	}

	$url  = dosb_image_mask_url( $settings );
	$tags = new WP_HTML_Tag_Processor( $content );

	if ( '' === $url || ! $tags->next_tag() ) {
		return $content;
	}

	$positions = array( 'top left', 'top center', 'top right', 'center left', 'center right', 'bottom left', 'bottom center', 'bottom right' );
	$style     = '--dosb-image-mask:url("' . $url . '");';

	if ( isset( $settings['fit'] ) && 'stretch' === $settings['fit'] ) {
		$style .= '--dosb-image-mask-size:100% 100%;';
	} elseif ( isset( $settings['position'] ) && in_array( $settings['position'], $positions, true ) ) {
		$style .= '--dosb-image-mask-position:' . $settings['position'] . ';';
	}

	$existing = rtrim( trim( (string) $tags->get_attribute( 'style' ) ), ';' );

	$tags->add_class( 'dosb-image-mask' );
	$tags->set_attribute( 'style', ( '' === $existing ? '' : $existing . ';' ) . $style );

	dosb_image_mask_enqueue( 'dosb-image-mask', 'style-index.css' );

	return $tags->get_updated_html();
}

// After core's "Enlarge on click" (15), which copies the classes of an Image to
// the enlarged one: that one shows the whole picture.
add_filter( 'render_block_core/image', 'dosb_image_mask_render', 20, 2 );
add_filter( 'render_block_core/post-featured-image', 'dosb_image_mask_render', 20, 2 );
