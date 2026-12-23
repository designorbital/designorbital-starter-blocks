<?php
/**
 * The page links at the bottom of the admin page's cards.
 *
 * One central list: each block or extension can have a Live Preview page and a
 * Documentation page on designorbital.com. A link left empty is not shown, so a
 * card without pages ends after its description.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns the page links of each card.
 *
 * Blocks are keyed by block name, extensions by slug.
 *
 * @return array[] Arrays with `preview` and `docs` URLs, keyed by block name or extension slug.
 */
function dosb_get_card_link_list() {
	$links = array(
		// Blocks.
		'designorbital-starter-blocks/slider'           => array(
			'preview' => 'https://designorbital.com/wordpress-block/slider-block-wordpress/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-slider-block/',
		),
		'designorbital-starter-blocks/countdown'        => array(
			'preview' => 'https://designorbital.com/wordpress-block/countdown-timer-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-countdown-timer-block/',
		),
		'designorbital-starter-blocks/number-counter'   => array(
			'preview' => 'https://designorbital.com/wordpress-block/number-counter-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-number-counter-block/',
		),
		'designorbital-starter-blocks/image-comparison' => array(
			'preview' => 'https://designorbital.com/wordpress-block/image-comparison-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-image-comparison-block/',
		),
		'designorbital-starter-blocks/search-popup'     => array(
			'preview' => 'https://designorbital.com/wordpress-block/search-popup-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-search-popup-block/',
		),
		'designorbital-starter-blocks/back-to-top'      => array(
			'preview' => 'https://designorbital.com/wordpress-block/back-to-top-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-back-to-top-block/',
		),
		'designorbital-starter-blocks/progress-bar'     => array(
			'preview' => 'https://designorbital.com/wordpress-block/progress-bar-block-wordpress/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-progress-bar-block/',
		),
		'designorbital-starter-blocks/rotating-badge'   => array(
			'preview' => 'https://designorbital.com/wordpress-block/rotating-badge-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-rotating-badge-block/',
		),
		'designorbital-starter-blocks/video-popup'      => array(
			'preview' => 'https://designorbital.com/wordpress-block/video-popup-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-video-popup-block/',
		),
		'designorbital-starter-blocks/opening-hours'    => array(
			'preview' => 'https://designorbital.com/wordpress-block/opening-hours-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-opening-hours-block/',
		),
		'designorbital-starter-blocks/open-status'      => array(
			'preview' => 'https://designorbital.com/wordpress-block/open-status-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-open-status-block/',
		),
		'designorbital-starter-blocks/product-colors'   => array(
			'preview' => 'https://designorbital.com/wordpress-block/product-colors-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-product-colors-block/',
		),
		'designorbital-starter-blocks/price-switcher'   => array(
			'preview' => 'https://designorbital.com/wordpress-block/price-switcher-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-price-switcher-block/',
		),
		'designorbital-starter-blocks/marquee'          => array(
			'preview' => 'https://designorbital.com/wordpress-block/marquee-block-wordpress/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-marquee-block/',
		),
		'designorbital-starter-blocks/design-library'   => array(
			'preview' => 'https://designorbital.com/wordpress-block/design-library-wordpress/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-starter-blocks-design-library/',
		),

		// Extensions, keyed by slug, e.g. 'z-index' => array( 'preview' => '', 'docs' => '' ).
		'post-slider'                                   => array(
			'preview' => 'https://designorbital.com/wordpress-block/post-slider-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-post-slider-block/',
		),
		'post-marquee'                                  => array(
			'preview' => 'https://designorbital.com/wordpress-block/post-marquee-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-post-marquee-block/',
		),
		'term-marquee'                                  => array(
			'preview' => 'https://designorbital.com/wordpress-block/term-marquee-block/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-term-marquee-block/',
		),
		'fill-height'                                   => array(
			'preview' => 'https://designorbital.com/wordpress-block/fill-height-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-fill-height-extension/',
		),
		'button-icon'                                   => array(
			'preview' => 'https://designorbital.com/wordpress-block/button-icon-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-button-icon-extension/',
		),
		'entrance-animation'                            => array(
			'preview' => 'https://designorbital.com/wordpress-block/entrance-animation-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-entrance-animation-extension/',
		),
		'image-mask'                                    => array(
			'preview' => 'https://designorbital.com/wordpress-block/image-mask-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-image-mask-extension/',
		),
		'image-scroll'                                  => array(
			'preview' => 'https://designorbital.com/wordpress-block/image-scroll-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-image-scroll-extension/',
		),
		'loop-animation'                                => array(
			'preview' => 'https://designorbital.com/wordpress-block/loop-animation-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-loop-animation-extension/',
		),
		'image-badge'                                   => array(
			'preview' => 'https://designorbital.com/wordpress-block/image-badge-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-image-badge-extension/',
		),
		'separator-leader'                              => array(
			'preview' => 'https://designorbital.com/wordpress-block/separator-leader-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-separator-leader-extension/',
		),
		'scroll-animation'                              => array(
			'preview' => 'https://designorbital.com/wordpress-block/scroll-animation-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-scroll-animation-extension/',
		),
		'responsive-columns'                            => array(
			'preview' => 'https://designorbital.com/wordpress-block/responsive-columns-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-responsive-columns-extension/',
		),
		'responsive-order'                              => array(
			'preview' => 'https://designorbital.com/wordpress-block/responsive-order-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-responsive-order-extension/',
		),
		'z-index'                                       => array(
			'preview' => 'https://designorbital.com/wordpress-block/z-index-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-z-index-extension/',
		),
		'group-card'                                    => array(
			'preview' => 'https://designorbital.com/wordpress-block/card-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-card-extension/',
		),
		'aspect-ratio'                                  => array(
			'preview' => 'https://designorbital.com/wordpress-block/responsive-aspect-ratio-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-responsive-aspect-ratio-extension/',
		),
		'nav-style'                                     => array(
			'preview' => 'https://designorbital.com/wordpress-block/navigation-style-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-navigation-style-extension/',
		),
		'nav-breakpoint'                                => array(
			'preview' => 'https://designorbital.com/wordpress-block/navigation-breakpoint-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-navigation-breakpoint-extension/',
		),
		'reading-time-text'                             => array(
			'preview' => 'https://designorbital.com/wordpress-block/reading-time-text-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-reading-time-text-extension/',
		),
		'position'                                      => array(
			'preview' => 'https://designorbital.com/wordpress-block/position-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-position-extension/',
		),
		'cursor-pattern-reveal'                         => array(
			'preview' => 'https://designorbital.com/wordpress-block/cursor-pattern-reveal-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-cursor-pattern-reveal-extension/',
		),
		'todays-date'                                   => array(
			'preview' => 'https://designorbital.com/wordpress-block/todays-date-extension/',
			'docs'    => 'https://designorbital.com/wordpress-doc/how-to-use-todays-date-extension/',
		),
	);

	/**
	 * Filters the page links of each card.
	 *
	 * @param array[] $links Arrays with `preview` and `docs` URLs, keyed by block name or extension slug.
	 */
	return (array) apply_filters( 'dosb_card_links', $links );
}

/**
 * Returns the non-empty page links of one card.
 *
 * @param string $id Block name or extension slug.
 * @return string[] URLs keyed by `preview` and `docs`; empty when the card has none.
 */
function dosb_get_card_links( $id ) {
	static $list = null;

	if ( null === $list ) {
		$list = dosb_get_card_link_list();
	}

	$links = array();

	foreach ( array( 'preview', 'docs' ) as $type ) {
		if ( ! empty( $list[ $id ][ $type ] ) ) {
			$links[ $type ] = esc_url_raw( $list[ $id ][ $type ] );
		}
	}

	return $links;
}
