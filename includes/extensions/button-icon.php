<?php
/**
 * Button Icon: an icon from WordPress's icon library before or after the text
 * of a Button.
 *
 * Off by default for every block. Without a chosen icon, the block's output is
 * not touched, the stylesheet does not load, and the block follows core.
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
function dosb_button_icon_attribute( $args, $name ) {
	if ( 'core/button' === $name ) {
		$args['attributes']['dosbButtonIcon'] = array( 'type' => 'object' );
	}

	return $args;
}
add_filter( 'register_block_type_args', 'dosb_button_icon_attribute', 10, 2 );

/**
 * Enqueues one of the extension's stylesheets.
 *
 * @param string $handle Style handle.
 * @param string $file   File name in the extension's build folder.
 */
function dosb_button_icon_enqueue( $handle, $file ) {
	$folder     = 'build/extensions/button-icon/';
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
 * Loads the editor's stylesheet inside the canvas, where it draws the icon.
 */
function dosb_button_icon_canvas_css() {
	if ( is_admin() ) {
		dosb_button_icon_enqueue( 'dosb-extension-button-icon', 'index.css' );
	}
}
add_action( 'enqueue_block_assets', 'dosb_button_icon_canvas_css' );

/**
 * Returns the SVG of an icon, when the editor's icon picker offers it.
 *
 * @param string $name        Icon name, like "core/arrow-right".
 * @param string $class_names Class names for the SVG.
 * @return string SVG markup, hidden from screen readers, or an empty string.
 */
function dosb_button_icon_svg( $name, $class_names ) {
	$icon = WP_Icons_Registry::get_instance()->get_registered_icon( $name );

	if ( ! $icon ) {
		return '';
	}

	// Core's Icon block leaves out the icons of non-public collections too.
	$collection = WP_Icon_Collections_Registry::get_instance()->get_registered( strtok( $name, '/' ) );

	if ( isset( $collection['public'] ) && ! $collection['public'] ) {
		return '';
	}

	// The line break at the end of WordPress's SVG files would show as a space.
	return trim( wp_get_icon( $name, array( 'class' => $class_names ) ) );
}

/**
 * Returns where the content of the button's link starts and ends.
 *
 * @param string $content Rendered block.
 * @return int[]|null Start and end offsets, or null without a link or button.
 */
function dosb_button_icon_find_text( $content ) {
	// Reads the positions WordPress's own HTML parser found.
	$tags = new class( $content ) extends WP_HTML_Tag_Processor {
		/**
		 * Returns the position of the current tag.
		 *
		 * @return WP_HTML_Span Position.
		 */
		public function get_span() {
			$this->set_bookmark( 'dosb-tag' );

			return $this->bookmarks['dosb-tag'];
		}
	};

	while ( $tags->next_tag() ) {
		$tag = $tags->get_tag();

		if ( ! in_array( $tag, array( 'A', 'BUTTON' ), true ) ) {
			continue;
		}

		$span  = $tags->get_span();
		$start = $span->start + $span->length;

		while ( $tags->next_tag( array( 'tag_closers' => 'visit' ) ) ) {
			if ( $tags->is_tag_closer() && $tag === $tags->get_tag() ) {
				return array( $start, $tags->get_span()->start );
			}
		}
	}

	return null;
}

/**
 * Adds the icon to the button on the front end.
 *
 * Done here rather than in saved markup, so removing the plugin can never make
 * a block invalid.
 *
 * @param string $content Rendered block.
 * @param array  $block   Parsed block.
 * @return string Rendered block.
 */
function dosb_button_icon_render( $content, $block ) {
	$settings = isset( $block['attrs']['dosbButtonIcon'] ) ? $block['attrs']['dosbButtonIcon'] : array();

	if ( empty( $settings['name'] ) || ! is_string( $settings['name'] ) ) {
		return $content;
	}

	$is_before = isset( $settings['position'] ) && 'before' === $settings['position'];
	$class     = 'dosb-button-icon' . ( $is_before ? ' dosb-button-icon--before' : '' );

	// Arrows point the other way on right-to-left sites. Must match index.js.
	if ( preg_match( '#/(?:(?:arrow|chevron)-(?:[a-z]+-)*(?:left|right)(?:-small)?|next|previous)$#', $settings['name'] ) ) {
		$class .= ' dosb-button-icon--directional';
	}

	$svg  = dosb_button_icon_svg( $settings['name'], $class );
	$text = '' === $svg ? null : dosb_button_icon_find_text( $content );

	if ( ! $text ) {
		return $content;
	}

	// The sizes follow the button's font size. Must match the ranges in index.js.
	$style = '';

	if ( isset( $settings['size'] ) && is_numeric( $settings['size'] ) ) {
		$style .= ';--dosb-button-icon-size:' . min( 3, max( 0.5, (float) $settings['size'] ) ) . 'em';
	}

	if ( isset( $settings['gap'] ) && is_numeric( $settings['gap'] ) ) {
		$style .= ';--dosb-button-icon-gap:' . min( 2, max( 0, (float) $settings['gap'] ) ) . 'em';
	}

	if ( '' !== $style ) {
		$tags = new WP_HTML_Tag_Processor( $svg );
		$tags->next_tag( 'svg' );

		// Line icons carry their own style, which has to stay.
		$existing = rtrim( trim( (string) $tags->get_attribute( 'style' ) ), ';' );

		$tags->set_attribute( 'style', ltrim( $existing . $style, ';' ) );
		$svg = $tags->get_updated_html();
	}

	dosb_button_icon_enqueue( 'dosb-button-icon', 'style-index.css' );

	// Keeps the icon on the same line as the text next to it: no line can break
	// beside the word joiner (U+2060), nor inside the span.
	return $is_before
		? substr_replace( $content, '<span class="dosb-button-icon-wrap">' . $svg . '&#8288;</span>', $text[0], 0 )
		: substr_replace( $content, '<span class="dosb-button-icon-wrap">&#8288;' . $svg . '</span>', $text[1], 0 );
}
add_filter( 'render_block_core/button', 'dosb_button_icon_render', 10, 2 );
