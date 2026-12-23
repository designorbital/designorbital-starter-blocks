<?php
/**
 * Short notes on the admin page's block cards, telling Lite users what Pro
 * adds to a block they already have. The card shows each note beside a Pro
 * badge, so a note lists the features without a "Pro adds" lead-in. Information only: the Lite block stays
 * complete, nothing is locked, and the notes never appear in the editor.
 *
 * The release's Pro-trace scan skips this one file on purpose, so the notes
 * can name Pro features. Keep anything other than these texts out of it.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns what Pro adds to each block and extension.
 *
 * @return string[] Notes, keyed by block name or extension slug.
 */
function dosb_get_upgrade_notes() {
	$notes = array(
		'designorbital-starter-blocks/slider'           => __( 'Carousels with several slides per view, Logo and Card Carousel designs, Post Slider and more dot styles.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/image-comparison' => __( 'Move on hover, a hint animation, fade mode with buttons, top and bottom on phones, and handle and label styles.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/number-counter'   => __( 'Live numbers from your site (posts, users, orders, custom fields), compact numbers like 12.5K, easing, start delays, an odometer roll and prefix and suffix styles.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/back-to-top'      => __( 'A ring that fills as visitors scroll, the scrolled percentage, your own image as icon, showing only when scrolling up, and Fade or Zoom entrances.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/progress-bar'     => __( 'Segmented, Circle, Circle Fill, Half Circle, Half Circle Fill and Box designs, label and value inside or outside, swapped or hidden, and spacing and area colors.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/rotating-badge'   => __( 'Two rings turning opposite ways, a Stamp design, turning as the page scrolls, speed-up or reverse on hover, a glass effect, an image as separator and a video play button in the middle.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/countdown'        => __( 'Evergreen and daily repeating timers, a start date, redirects, Flip and Circle designs, inline labels and card styles for each counter.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/opening-hours'    => __( 'Holidays and other special dates, “Opening soon” and “Closing soon”, business details for search engines and nine more designs.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/open-status'      => __( '“Opening soon” and “Closing soon” in their own color, and icons that change with the status: check and cross, door or clock.', 'designorbital-starter-blocks' ),
		'designorbital-starter-blocks/price-switcher'   => __( 'Up to ten options instead of three, and six more designs.', 'designorbital-starter-blocks' ),
		'entrance-animation'                            => __( 'Items and posts coming in one by one, Image Reveal, Text Reveal by line or word, Blur In, distance, easing and repeat.', 'designorbital-starter-blocks' ),
		'image-mask'                                    => __( 'Your own shape: use any image with a transparent background as the mask.', 'designorbital-starter-blocks' ),
		'image-scroll'                                  => __( 'How long the image takes to scroll, and an arrow that shows it scrolls.', 'designorbital-starter-blocks' ),
		'loop-animation'                                => __( 'Pendulum, Hinge and Slide, how far each effect moves, the pivot point, easing and pause on hover.', 'designorbital-starter-blocks' ),
	);

	/**
	 * Filters what Pro adds to each block. Pro returns none.
	 *
	 * @param string[] $notes Notes, keyed by block name or extension slug.
	 */
	return (array) apply_filters( 'dosb_upgrade_notes', $notes );
}

/**
 * Returns the cards about Pro on the Dashboard, shown beside an upgrade link.
 *
 * @return array[] Cards with `title` and `description`.
 */
function dosb_get_upgrade_cards() {
	return array(
		array(
			'title'       => __( 'More patterns', 'designorbital-starter-blocks' ),
			'description' => __( 'Every pattern in the Design Library: more than 120 extra ones, such as headers, post sliders, marquees, cards and animated sections.', 'designorbital-starter-blocks' ),
		),
		array(
			'title'       => __( 'Carousels and Post Slider', 'designorbital-starter-blocks' ),
			'description' => __( 'Show several slides side by side, use logo and card carousels, and turn the posts of any Query Loop into a slider.', 'designorbital-starter-blocks' ),
		),
		array(
			'title'       => __( 'Marquee', 'designorbital-starter-blocks' ),
			'description' => __( 'Move logos, text, posts or categories across the screen in an endless loop.', 'designorbital-starter-blocks' ),
		),
		array(
			'title'       => __( 'More animations', 'designorbital-starter-blocks' ),
			'description' => __( 'Move, fade or zoom blocks as the page scrolls, reveal text word by word, and light up a pattern around the mouse.', 'designorbital-starter-blocks' ),
		),
	);
}
