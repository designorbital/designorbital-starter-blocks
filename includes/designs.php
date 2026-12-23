<?php
/**
 * Ready designs of the simpler blocks, for their Change design button
 * (src/editor/change-design.js) and the inserter's Patterns tab.
 *
 * Colors and sizes are plain values, so a design looks the same on any theme.
 * Opening Hours and Price Switcher have designs in their own folders.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns the address of a sample picture.
 *
 * @param string $name File name without extension.
 * @return string URL.
 */
function dosb_design_image( $name ) {
	return plugins_url( 'build/images/' . $name . '.webp', DOSB_FILE );
}

/**
 * Returns the inner blocks a design needs for its picture. Changing the
 * design of a block keeps the user's own.
 *
 * @param string $block Block name without namespace.
 * @return string Block markup.
 */
function dosb_design_inner_blocks( $block ) {
	if ( 'rotating-badge' === $block ) {
		return '<!-- wp:heading {"level":3} --><h3 class="wp-block-heading">25+</h3><!-- /wp:heading -->';
	}

	if ( 'slider' !== $block ) {
		return '';
	}

	$slides = '';

	foreach (
		array(
			array( '#1e293b', __( 'First slide', 'designorbital-starter-blocks' ) ),
			array( '#7c2d12', __( 'Second slide', 'designorbital-starter-blocks' ) ),
			array( '#14532d', __( 'Third slide', 'designorbital-starter-blocks' ) ),
		) as list( $color, $title )
	) {
		$slides .= get_comment_delimited_block_content(
			'designorbital-starter-blocks/slide',
			array(
				'layout' => array(
					'type'              => 'flex',
					'orientation'       => 'vertical',
					'justifyContent'    => 'center',
					'verticalAlignment' => 'center',
				),
				'style'  => array(
					'color'      => array(
						'background' => $color,
						'text'       => '#ffffff',
					),
					'dimensions' => array( 'minHeight' => '320px' ),
				),
			),
			'<!-- wp:heading {"level":3} --><h3 class="wp-block-heading">' . esc_html( $title ) . '</h3><!-- /wp:heading -->'
		);
	}

	return $slides;
}

/**
 * Returns the designs: per block name without namespace, the design's name
 * with its title and attributes.
 *
 * @return array[] Designs.
 */
function dosb_get_block_designs() {
	$padding = static function ( $block, $inline ) {
		return array(
			'padding' => array(
				'top'    => $block,
				'bottom' => $block,
				'left'   => $inline,
				'right'  => $inline,
			),
		);
	};

	$dark = array(
		'background' => '#1c1c1c',
		'text'       => '#ffffff',
	);

	$images = array(
		'beforeUrl' => dosb_design_image( 'comparison-before' ),
		'afterUrl'  => dosb_design_image( 'comparison-after' ),
	);

	$counter = array(
		'endNumber' => 1250,
		'suffix'    => '+',
	);

	return array(
		'countdown'        => array(
			'boxed'   => array(
				__( 'Countdown: boxes', 'designorbital-starter-blocks' ),
				array(
					'className' => 'is-style-boxed',
					'labelSize' => 14,
					'style'     => array( 'typography' => array( 'fontSize' => '40px' ) ),
				),
			),
			'outline' => array(
				__( 'Countdown: outlined boxes', 'designorbital-starter-blocks' ),
				array(
					'className' => 'is-style-outlined',
					'labelSize' => 14,
					'style'     => array( 'typography' => array( 'fontSize' => '40px' ) ),
				),
			),
			'clock'   => array(
				__( 'Countdown: clock with colons', 'designorbital-starter-blocks' ),
				array(
					'separator' => ':',
					'labelSize' => 13,
					'style'     => array(
						'typography' => array(
							'fontSize'   => '52px',
							'fontWeight' => '700',
						),
					),
				),
			),
			'dark'    => array(
				__( 'Countdown: dark card', 'designorbital-starter-blocks' ),
				array(
					'labelSize'  => 13,
					'labelColor' => '#b8b8b8',
					'style'      => array(
						'color'      => $dark,
						'border'     => array( 'radius' => '16px' ),
						'spacing'    => $padding( '28px', '28px' ),
						'typography' => array(
							'fontSize'   => '44px',
							'fontWeight' => '600',
						),
					),
				),
			),
			'accent'  => array(
				__( 'Countdown: dark boxes, orange labels', 'designorbital-starter-blocks' ),
				array(
					'className'  => 'is-style-boxed',
					'boxColor'   => '#1c1c1c',
					'labelColor' => '#fdba74',
					'labelSize'  => 13,
					'style'      => array(
						'color'      => array( 'text' => '#ffffff' ),
						'typography' => array( 'fontSize' => '40px' ),
					),
				),
			),
		),
		'number-counter'   => array(
			'bold'  => array(
				__( 'Number: large and bold', 'designorbital-starter-blocks' ),
				$counter + array(
					'style' => array(
						'typography' => array(
							'fontSize'   => '64px',
							'fontWeight' => '700',
							'lineHeight' => '1.1',
						),
					),
				),
			),
			'light' => array(
				__( 'Number: large and light', 'designorbital-starter-blocks' ),
				$counter + array(
					'style' => array(
						'typography' => array(
							'fontSize'      => '72px',
							'fontWeight'    => '300',
							'lineHeight'    => '1.1',
							'letterSpacing' => '-2px',
						),
					),
				),
			),
			'card'  => array(
				__( 'Number: outlined card', 'designorbital-starter-blocks' ),
				$counter + array(
					'style' => array(
						'border'     => array(
							'width'  => '1px',
							'style'  => 'solid',
							'radius' => '14px',
						),
						'spacing'    => $padding( '28px', '28px' ),
						'typography' => array(
							'fontSize'   => '48px',
							'fontWeight' => '600',
							'lineHeight' => '1.1',
							'textAlign'  => 'center',
						),
					),
				),
			),
			'dark'  => array(
				__( 'Number: dark card', 'designorbital-starter-blocks' ),
				$counter + array(
					'style' => array(
						'color'      => $dark,
						'border'     => array( 'radius' => '14px' ),
						'spacing'    => $padding( '28px', '28px' ),
						'typography' => array(
							'fontSize'   => '48px',
							'fontWeight' => '600',
							'lineHeight' => '1.1',
							'textAlign'  => 'center',
						),
					),
				),
			),
			'color' => array(
				__( 'Number: blue', 'designorbital-starter-blocks' ),
				$counter + array(
					'style' => array(
						'color'      => array( 'text' => '#2563eb' ),
						'typography' => array(
							'fontSize'   => '64px',
							'fontWeight' => '700',
							'lineHeight' => '1.1',
						),
					),
				),
			),
		),
		'progress-bar'     => array(
			'thin'     => array(
				__( 'Progress bar: thin line', 'designorbital-starter-blocks' ),
				array( 'progressBarThickness' => 4 ),
			),
			'inside'   => array(
				__( 'Progress bar: value inside', 'designorbital-starter-blocks' ),
				array(
					'progressBarThickness'     => 28,
					'progressBarValuePosition' => 'inside',
					'progressBarFillColor'     => '#1c1c1c',
					'progressBarValueColor'    => '#ffffff',
				),
			),
			'striped'  => array(
				__( 'Progress bar: moving stripes', 'designorbital-starter-blocks' ),
				array(
					'progressBarThickness'       => 16,
					'progressBarStriped'         => true,
					'progressBarStripedAnimated' => true,
					'progressBarFillColor'       => '#2563eb',
				),
			),
			'gradient' => array(
				__( 'Progress bar: gradient', 'designorbital-starter-blocks' ),
				array(
					'progressBarThickness'    => 14,
					'progressBarFillGradient' => 'linear-gradient(90deg,#f97316 0%,#db2777 100%)',
				),
			),
			'square'   => array(
				__( 'Progress bar: square corners', 'designorbital-starter-blocks' ),
				array(
					'progressBarThickness'  => 12,
					'progressBarRounded'    => false,
					'progressBarFillColor'  => '#15803d',
					'progressBarTrackColor' => '#dcfce7',
				),
			),
		),
		'rotating-badge'   => array(
			'ring'    => array(
				__( 'Badge: ring of text', 'designorbital-starter-blocks' ),
				array(),
			),
			'center'  => array(
				__( 'Badge: dark center', 'designorbital-starter-blocks' ),
				array(
					'centerBackground' => '#1c1c1c',
					'centerColor'      => '#ffffff',
				),
			),
			'dark'    => array(
				__( 'Badge: dark circle', 'designorbital-starter-blocks' ),
				array(
					'ringInset' => 12,
					'style'     => array(
						'color'  => $dark,
						'border' => array( 'radius' => '999px' ),
					),
				),
			),
			'outline' => array(
				__( 'Badge: outlined circle', 'designorbital-starter-blocks' ),
				array(
					'ringInset' => 12,
					'style'     => array(
						'border' => array(
							'width'  => '1px',
							'style'  => 'solid',
							'radius' => '999px',
						),
					),
				),
			),
		),
		'back-to-top'      => array(
			'circle'  => array(
				__( 'Back to top: dark circle', 'designorbital-starter-blocks' ),
				array(
					'style' => array(
						'color'  => $dark,
						'border' => array( 'radius' => '999px' ),
					),
				),
			),
			'outline' => array(
				__( 'Back to top: outlined circle', 'designorbital-starter-blocks' ),
				array(
					'backToTopIcon' => 'caret-up',
					'style'         => array(
						'color'  => array(
							'background' => '#ffffff',
							'text'       => '#1c1c1c',
						),
						'border' => array(
							'color'  => '#1c1c1c',
							'width'  => '1px',
							'radius' => '999px',
						),
					),
				),
			),
			'square'  => array(
				__( 'Back to top: blue square', 'designorbital-starter-blocks' ),
				array(
					'backToTopIcon' => 'caret-double-up',
					'style'         => array(
						'color'  => array(
							'background' => '#2563eb',
							'text'       => '#ffffff',
						),
						'border' => array( 'radius' => '10px' ),
					),
				),
			),
			'pill'    => array(
				__( 'Back to top: icon and text', 'designorbital-starter-blocks' ),
				array(
					'backToTopDisplay' => 'icon-text',
					'style'            => array(
						'color'      => $dark,
						'border'     => array( 'radius' => '999px' ),
						'spacing'    => $padding( '12px', '20px' ),
						'typography' => array( 'fontSize' => '15px' ),
					),
				),
			),
		),
		'image-comparison' => array(
			'plain'    => array(
				__( 'Before and after: plain', 'designorbital-starter-blocks' ),
				$images,
			),
			'rounded'  => array(
				__( 'Before and after: rounded with labels', 'designorbital-starter-blocks' ),
				$images + array(
					'showLabels' => true,
					'style'      => array( 'border' => array( 'radius' => '20px' ) ),
				),
			),
			'vertical' => array(
				__( 'Before and after: up and down', 'designorbital-starter-blocks' ),
				$images + array(
					'direction' => 'vertical',
					'style'     => array( 'border' => array( 'radius' => '20px' ) ),
				),
			),
			'framed'   => array(
				__( 'Before and after: framed', 'designorbital-starter-blocks' ),
				$images + array(
					'showLabels' => true,
					'style'      => array(
						'border' => array(
							'color'  => '#1c1c1c',
							'width'  => '6px',
							'radius' => '12px',
						),
					),
				),
			),
		),
		'slider'           => array(
			'sides'   => array(
				__( 'Slider: arrows on the sides', 'designorbital-starter-blocks' ),
				array(),
			),
			'bottom'  => array(
				__( 'Slider: arrows below', 'designorbital-starter-blocks' ),
				array( 'settings' => array( 'arrowsPosition' => 'bottom' ) ),
			),
			'overlay' => array(
				__( 'Slider: dots on the slide', 'designorbital-starter-blocks' ),
				array(
					'settings' => array(
						'paginationPosition'      => 'overlay',
						'paginationColor'         => '#ffffff',
						'paginationInactiveColor' => '#ffffff80',
						'arrowColor'              => '#1c1c1c',
						'arrowBackground'         => '#ffffff',
					),
				),
			),
			'minimal' => array(
				__( 'Slider: round dots only', 'designorbital-starter-blocks' ),
				array(
					'settings' => array(
						'arrows'   => false,
						'dotStyle' => 'dots',
					),
				),
			),
		),
		'open-status'      => array(
			'dot'    => array(
				__( 'Open status: dot', 'designorbital-starter-blocks' ),
				array( 'marker' => 'dot' ),
			),
			'pill'   => array(
				__( 'Open status: pill', 'designorbital-starter-blocks' ),
				array(
					'marker'    => 'dot',
					'className' => 'is-style-pill',
				),
			),
			'dark'   => array(
				__( 'Open status: dark pill', 'designorbital-starter-blocks' ),
				array(
					'marker'      => 'dot',
					'openColor'   => '#4ade80',
					'closedColor' => '#f87171',
					'className'   => 'is-style-pill',
					'style'       => array(
						'color'   => $dark,
						'border'  => array(
							'color' => '#1c1c1c',
							'width' => '1px',
						),
						'spacing' => $padding( '0.5em', '1.1em' ),
					),
				),
			),
			'card'   => array(
				__( 'Open status: card', 'designorbital-starter-blocks' ),
				array(
					'marker' => 'dot',
					'style'  => array(
						'border'  => array(
							'radius' => '12px',
							'width'  => '1px',
						),
						'spacing' => $padding( '1em', '1.25em' ),
					),
				),
			),
			'banner' => array(
				__( 'Open status: banner', 'designorbital-starter-blocks' ),
				array( 'className' => 'is-style-banner' ),
			),
			'large'  => array(
				__( 'Open status: large and centered', 'designorbital-starter-blocks' ),
				array(
					'marker' => 'dot',
					'style'  => array(
						'typography' => array(
							'fontSize'   => '1.75em',
							'fontWeight' => '600',
							'lineHeight' => '1.3',
							'textAlign'  => 'center',
						),
					),
				),
			),
		),
	);
}

/**
 * Registers the designs as patterns of their blocks.
 */
function dosb_register_block_designs() {
	register_block_pattern_category(
		'dosb-block-designs',
		array( 'label' => __( 'DesignOrbital Block Designs', 'designorbital-starter-blocks' ) )
	);

	/**
	 * Filters the ready designs of the simpler blocks.
	 *
	 * Other code can add designs.
	 *
	 * @param array[] $designs Per block name without namespace, designs keyed by
	 *                         name: title and attributes.
	 */
	$designs  = apply_filters( 'dosb_block_designs', dosb_get_block_designs() );
	$disabled = dosb_get_disabled_blocks();

	// Preview widths: small blocks are unreadable at a page's width.
	$widths = array(
		'back-to-top'      => 260,
		'image-comparison' => 800,
		'number-counter'   => 320,
		'progress-bar'     => 360,
		'rotating-badge'   => 280,
		'slider'           => 800,
		'video-popup'      => 260,
	);

	foreach ( $designs as $block => $list ) {
		$block_name = 'designorbital-starter-blocks/' . $block;

		if ( in_array( $block_name, $disabled, true ) ) {
			continue;
		}

		/**
		 * Filters the inner blocks of a block's designs.
		 *
		 * @param string $inner Block markup.
		 * @param string $block Block name without namespace.
		 */
		$inner = apply_filters( 'dosb_design_inner_blocks', dosb_design_inner_blocks( $block ), $block );

		foreach ( $list as $name => list( $title, $attributes ) ) {
			register_block_pattern(
				'designorbital-starter-blocks/' . $block . '-' . $name,
				array(
					'title'         => $title,
					'content'       => get_comment_delimited_block_content( $block_name, $attributes, $inner ),
					'categories'    => array( 'dosb-block-designs' ),
					'blockTypes'    => array( $block_name ),
					'viewportWidth' => isset( $widths[ $block ] ) ? $widths[ $block ] : 480,
				)
			);
		}
	}
}
add_action( 'init', 'dosb_register_block_designs' );
