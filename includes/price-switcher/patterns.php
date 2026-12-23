<?php
/**
 * Ready designs for the Price Switcher block, shown by its Choose button and
 * Change design toolbar button, and in the inserter's Patterns tab.
 *
 * Made of core blocks and the plugin's price blocks. Fonts, buttons and text
 * colours come from the theme; borders are a see-through grey, so they suit
 * light and dark themes.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns the markup of a Group.
 *
 * @param string $content Inner blocks.
 * @param array  $layout  Layout attribute.
 * @param array  $style   Style attribute: spacing, border and color.
 * @param array  $attrs   More attributes, such as `align`.
 * @return string Block markup.
 */
function dosb_price_pattern_group( $content, $layout, $style = array(), $attrs = array() ) {
	$tag = isset( $attrs['tagName'] ) ? $attrs['tagName'] : 'div';

	if ( $style ) {
		$attrs['style'] = $style;
	}

	$attrs['layout'] = $layout;
	$classes         = 'wp-block-group';
	$css             = '';

	if ( isset( $attrs['align'] ) ) {
		$classes .= ' align' . $attrs['align'];
	}

	// The gap is printed by WordPress, not saved in the markup.
	unset( $style['spacing']['blockGap'] );

	if ( isset( $style['border'] ) && isset( $style['border']['color'] ) ) {
		$classes .= ' has-border-color';
	}

	if ( isset( $style['color']['text'] ) ) {
		$classes .= ' has-text-color';
	}

	if ( isset( $style['color']['background'] ) ) {
		$classes .= ' has-background';
	}

	// The order in which the editor saves the styles.
	foreach ( array( 'color', 'width', 'radius' ) as $property ) {
		if ( isset( $style['border'][ $property ] ) && ! is_array( $style['border'][ $property ] ) ) {
			$css .= 'border-' . $property . ':' . $style['border'][ $property ] . ';';
		}

		if ( 'color' === $property && isset( $style['border']['style'] ) ) {
			$css .= 'border-style:' . $style['border']['style'] . ';';
		}
	}

	foreach ( array( 'text' => 'color', 'background' => 'background-color' ) as $name => $property ) {
		if ( isset( $style['color'][ $name ] ) ) {
			$css .= $property . ':' . $style['color'][ $name ] . ';';
		}
	}

	foreach ( array( 'margin', 'padding' ) as $property ) {
		if ( isset( $style['spacing'][ $property ] ) ) {
			foreach ( $style['spacing'][ $property ] as $side => $value ) {
				$css .= $property . '-' . $side . ':' . $value . ';';
			}
		}
	}

	return '<!-- wp:group ' . serialize_block_attributes( $attrs ) . ' -->
<' . $tag . ' class="' . $classes . '"' . ( $css ? ' style="' . rtrim( $css, ';' ) . '"' : '' ) . '>' . $content . '</' . $tag . '>
<!-- /wp:group -->';
}

/**
 * Returns the markup of blocks below each other.
 *
 * @param string $content Inner blocks.
 * @param string $gap     Space between them.
 * @param array  $style   More styles.
 * @param string $justify Where they stand: `stretch`, `left` or `center`.
 * @return string Block markup.
 */
function dosb_price_pattern_stack( $content, $gap = '0.5em', $style = array(), $justify = 'stretch' ) {
	$style['spacing']['blockGap'] = $gap;

	return dosb_price_pattern_group(
		$content,
		array(
			'type'           => 'flex',
			'orientation'    => 'vertical',
			'justifyContent' => $justify,
		),
		$style
	);
}

/**
 * Returns the markup of a card.
 *
 * @param string $content Inner blocks.
 * @param array  $style   Styles that replace the card's own.
 * @param bool   $strong  Whether the card stands out: an outline in the text colour.
 * @return string Block markup.
 */
function dosb_price_pattern_card( $content, $style = array(), $strong = false ) {
	$line = $strong ? array(
		'width' => '2px',
		'style' => 'solid',
	) : array(
		'color' => '#80808059',
		'width' => '1px',
	);

	return dosb_price_pattern_stack(
		$content,
		'1.25em',
		array_replace_recursive(
			array(
				'border'  => $line + array( 'radius' => '16px' ),
				'spacing' => array(
					'padding' => array(
						'top'    => '1.75em',
						'right'  => '1.75em',
						'bottom' => '1.75em',
						'left'   => '1.75em',
					),
				),
			),
			$style
		)
	);
}

/**
 * Returns the markup of cards beside each other, fewer in a row on phones.
 *
 * @param string[] $cards Cards.
 * @param int      $count Cards in a row, at most.
 * @param string   $width Narrowest width of a card.
 * @param string   $gap   Space between them.
 * @return string Block markup.
 */
function dosb_price_pattern_grid( $cards, $count = 3, $width = '16rem', $gap = '1.5em' ) {
	return dosb_price_pattern_group(
		implode( "\n\n", $cards ),
		array(
			'type'               => 'grid',
			'columnCount'        => $count,
			'minimumColumnWidth' => $width,
		),
		array( 'spacing' => array( 'blockGap' => $gap ) )
	);
}

/**
 * Returns the markup of a heading without margins of its own.
 *
 * @param string $text  Escaped text.
 * @param int    $level Heading level.
 * @param string $size  Font size.
 * @param string $align Text alignment.
 * @return string Block markup.
 */
function dosb_price_pattern_heading( $text, $level = 3, $size = '1.25em', $align = '' ) {
	$style = array(
		'spacing'    => array(
			'margin' => array(
				'top'    => '0',
				'bottom' => '0',
			),
		),
		'typography' => array( 'fontSize' => $size ),
	);

	if ( $align ) {
		$style['typography']['textAlign'] = $align;
	}

	$attrs = 2 === $level ? array() : array( 'level' => $level );

	$attrs['style'] = $style;

	return '<!-- wp:heading ' . serialize_block_attributes( $attrs ) . ' -->
<h' . $level . ' class="wp-block-heading' . ( $align ? ' has-text-align-' . $align : '' ) . '" style="margin-top:0;margin-bottom:0;font-size:' . $size . '">' . $text . '</h' . $level . '>
<!-- /wp:heading -->';
}

/**
 * Returns the markup of a paragraph.
 *
 * @param string $text  Escaped text.
 * @param string $size  Font size, or an empty string for the theme's.
 * @param string $align Text alignment.
 * @return string Block markup.
 */
function dosb_price_pattern_text( $text, $size = '0.9em', $align = '' ) {
	$typography = array();

	if ( $size ) {
		$typography['fontSize'] = $size;
	}

	if ( $align ) {
		$typography['textAlign'] = $align;
	}

	return '<!-- wp:paragraph' . ( $typography ? ' ' . serialize_block_attributes( array( 'style' => array( 'typography' => $typography ) ) ) : '' ) . ' -->
<p' . ( $align ? ' class="has-text-align-' . $align . '"' : '' ) . ( $size ? ' style="font-size:' . $size . '"' : '' ) . '>' . $text . '</p>
<!-- /wp:paragraph -->';
}

/**
 * Returns the markup of a list.
 *
 * @param string[] $items Escaped texts.
 * @return string Block markup.
 */
function dosb_price_pattern_list( $items ) {
	$content = array();

	foreach ( $items as $item ) {
		$content[] = '<!-- wp:list-item -->
<li>' . $item . '</li>
<!-- /wp:list-item -->';
	}

	return '<!-- wp:list {"style":{"spacing":{"padding":{"left":"1.2em"}},"typography":{"fontSize":"0.9em","lineHeight":"1.9"}}} -->
<ul style="padding-left:1.2em;font-size:0.9em;line-height:1.9" class="wp-block-list">' . implode( "\n\n", $content ) . '</ul>
<!-- /wp:list -->';
}

/**
 * Returns the markup of a button as wide as its card and at its end.
 *
 * @param string $text    Escaped text.
 * @param bool   $outline Outline instead of filled.
 * @return string Block markup.
 */
function dosb_price_pattern_button( $text, $outline = false ) {
	$attrs = array( 'style' => array( 'dimensions' => array( 'width' => '100%' ) ) );

	if ( $outline ) {
		$attrs = array( 'className' => 'is-style-outline' ) + $attrs;
	}

	return '<!-- wp:buttons {"style":{"spacing":{"margin":{"top":"auto"}}}} -->
<div class="wp-block-buttons" style="margin-top:auto"><!-- wp:button ' . serialize_block_attributes( $attrs ) . ' -->
<div class="wp-block-button' . ( $outline ? ' is-style-outline' : '' ) . '"><a class="wp-block-button__link wp-element-button">' . $text . '</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->';
}

/**
 * Returns the markup of a price.
 *
 * @param string[] $prices Prices, one for each option.
 * @param string   $size   Font size.
 * @param string   $suffix Text after the price.
 * @return string Block markup.
 */
function dosb_price_pattern_price( $prices, $size = '2.25em', $suffix = '' ) {
	$attrs = array( 'prices' => $prices );

	if ( $suffix ) {
		$attrs['suffix'] = $suffix;
	}

	$attrs['style'] = array(
		'spacing'    => array(
			'margin' => array(
				'top'    => '0',
				'bottom' => '0',
			),
		),
		'typography' => array(
			'fontSize'   => $size,
			'fontWeight' => '700',
			'lineHeight' => '1.15',
		),
	);

	return '<!-- wp:designorbital-starter-blocks/switch-price ' . serialize_block_attributes( $attrs ) . ' /-->';
}

/**
 * Returns the markup of the options in one bar.
 *
 * @param string $justify Where the bar stands: `center` or `left`.
 * @param array  $attrs   More attributes, such as the selected option's colours.
 * @return string Block markup.
 */
function dosb_price_pattern_options( $justify = 'center', $attrs = array() ) {
	$attrs['className'] = 'is-style-segmented';

	return dosb_price_pattern_group(
		'<!-- wp:designorbital-starter-blocks/price-options ' . serialize_block_attributes( $attrs ) . ' /-->',
		array(
			'type'           => 'flex',
			'justifyContent' => $justify,
		)
	);
}

/**
 * Returns the markup of a service, a dotted line and its price in one row.
 *
 * @param string   $name   Escaped name.
 * @param string[] $prices Prices, one for each option.
 * @return string Block markup.
 */
function dosb_price_pattern_row( $name, $prices ) {
	return dosb_price_pattern_group(
		dosb_price_pattern_text( $name, '' ) . '

<!-- wp:separator {"className":"is-style-dosb-leader"} -->
<hr class="wp-block-separator has-alpha-channel-opacity is-style-dosb-leader"/>
<!-- /wp:separator -->

' . dosb_price_pattern_price( $prices, '1em' ),
		array(
			'type'     => 'flex',
			'flexWrap' => 'nowrap',
		),
		array( 'spacing' => array( 'blockGap' => '0.75em' ) )
	);
}

/**
 * Returns the markup of a Price Switcher.
 *
 * @param string  $label   What the options are, for screen readers.
 * @param array[] $options Options: `label` and, if any, `note`.
 * @param string  $content Inner blocks.
 * @param array   $attrs   More attributes.
 * @return string Block markup.
 */
function dosb_price_pattern_switcher( $label, $options, $content, $attrs = array() ) {
	$attrs = array(
		'options' => $options,
		'label'   => $label,
	) + $attrs + array( 'style' => array( 'spacing' => array( 'blockGap' => '2em' ) ) );

	return '<!-- wp:designorbital-starter-blocks/price-switcher ' . serialize_block_attributes( $attrs ) . ' -->
' . $content . '
<!-- /wp:designorbital-starter-blocks/price-switcher -->';
}

/**
 * Returns the plugin's designs.
 *
 * @return array[] Patterns keyed by name.
 */
function dosb_get_price_patterns() {
	$sizes = array(
		array( 'label' => __( 'Small', 'designorbital-starter-blocks' ) ),
		array( 'label' => __( 'Medium', 'designorbital-starter-blocks' ) ),
		array( 'label' => __( 'Large', 'designorbital-starter-blocks' ) ),
	);
	$month = __( 'per month', 'designorbital-starter-blocks' );

	$service = static function ( $name, $text, $prices ) {
		return dosb_price_pattern_card(
			dosb_price_pattern_stack( dosb_price_pattern_heading( $name ) . "\n\n" . dosb_price_pattern_text( $text ) ) . "\n\n" .
			dosb_price_pattern_price( $prices ) . "\n\n" .
			dosb_price_pattern_button( esc_html__( 'Book now', 'designorbital-starter-blocks' ) )
		);
	};

	$plan = static function ( $name, $text, $prices, $features ) use ( $month ) {
		return dosb_price_pattern_card(
			dosb_price_pattern_stack( dosb_price_pattern_heading( $name ) . "\n\n" . dosb_price_pattern_text( $text ) ) . "\n\n" .
			dosb_price_pattern_price( $prices, '2.25em', $month ) . "\n\n" .
			dosb_price_pattern_list( $features ) . "\n\n" .
			dosb_price_pattern_button( esc_html__( 'Get started', 'designorbital-starter-blocks' ) )
		);
	};

	return array(
		'cards'  => array(
			'title'   => __( 'Prices: simple cards', 'designorbital-starter-blocks' ),
			'content' => dosb_price_pattern_switcher(
				__( 'Size', 'designorbital-starter-blocks' ),
				$sizes,
				dosb_price_pattern_options() . "\n\n" . dosb_price_pattern_grid(
					array(
						$service( esc_html__( 'Basic', 'designorbital-starter-blocks' ), esc_html__( 'The essentials, done well.', 'designorbital-starter-blocks' ), array( '$40', '$55', '$70' ) ),
						$service( esc_html__( 'Complete', 'designorbital-starter-blocks' ), esc_html__( 'Everything most people need.', 'designorbital-starter-blocks' ), array( '$60', '$80', '$100' ) ),
						$service( esc_html__( 'Premium', 'designorbital-starter-blocks' ), esc_html__( 'All of it, with extra care.', 'designorbital-starter-blocks' ), array( '$90', '$115', '$140' ) ),
					)
				),
				array( 'align' => 'wide' )
			),
		),
		'plans'  => array(
			'title'   => __( 'Prices: plans with features', 'designorbital-starter-blocks' ),
			'content' => dosb_price_pattern_switcher(
				__( 'Billing', 'designorbital-starter-blocks' ),
				array(
					array( 'label' => __( 'Monthly', 'designorbital-starter-blocks' ) ),
					array(
						'label' => __( 'Yearly', 'designorbital-starter-blocks' ),
						'note'  => __( 'Save 20%', 'designorbital-starter-blocks' ),
					),
				),
				dosb_price_pattern_options() . "\n\n" . dosb_price_pattern_grid(
					array(
						$plan(
							esc_html__( 'Starter', 'designorbital-starter-blocks' ),
							esc_html__( 'For one person.', 'designorbital-starter-blocks' ),
							array( '$10', '$8' ),
							array(
								esc_html__( '3 projects', 'designorbital-starter-blocks' ),
								esc_html__( '5 GB storage', 'designorbital-starter-blocks' ),
								esc_html__( 'Email support', 'designorbital-starter-blocks' ),
							)
						),
						$plan(
							esc_html__( 'Team', 'designorbital-starter-blocks' ),
							esc_html__( 'For small teams.', 'designorbital-starter-blocks' ),
							array( '$30', '$24' ),
							array(
								esc_html__( '20 projects', 'designorbital-starter-blocks' ),
								esc_html__( '50 GB storage', 'designorbital-starter-blocks' ),
								esc_html__( 'Shared calendar', 'designorbital-starter-blocks' ),
								esc_html__( 'Chat support', 'designorbital-starter-blocks' ),
							)
						),
						$plan(
							esc_html__( 'Business', 'designorbital-starter-blocks' ),
							esc_html__( 'For growing companies.', 'designorbital-starter-blocks' ),
							array( '$60', '$48' ),
							array(
								esc_html__( 'Unlimited projects', 'designorbital-starter-blocks' ),
								esc_html__( '500 GB storage', 'designorbital-starter-blocks' ),
								esc_html__( 'Reports', 'designorbital-starter-blocks' ),
								esc_html__( 'Phone support', 'designorbital-starter-blocks' ),
							)
						),
					)
				),
				array( 'align' => 'wide' )
			),
		),
		'list'   => array(
			'title'   => __( 'Prices: price list', 'designorbital-starter-blocks' ),
			'content' => dosb_price_pattern_switcher(
				__( 'Hair length', 'designorbital-starter-blocks' ),
				array(
					array( 'label' => __( 'Short', 'designorbital-starter-blocks' ) ),
					array( 'label' => __( 'Medium', 'designorbital-starter-blocks' ) ),
					array( 'label' => __( 'Long', 'designorbital-starter-blocks' ) ),
				),
				dosb_price_pattern_heading( esc_html__( 'Our prices', 'designorbital-starter-blocks' ), 2, '1.75em', 'center' ) . "\n\n" .
				dosb_price_pattern_options() . "\n\n" .
				dosb_price_pattern_stack(
					implode(
						"\n\n",
						array(
							dosb_price_pattern_row( esc_html__( 'Cut and finish', 'designorbital-starter-blocks' ), array( '$45', '$55', '$65' ) ),
							dosb_price_pattern_row( esc_html__( 'Blow-dry', 'designorbital-starter-blocks' ), array( '$30', '$38', '$46' ) ),
							dosb_price_pattern_row( esc_html__( 'Full color', 'designorbital-starter-blocks' ), array( '$85', '$105', '$130' ) ),
							dosb_price_pattern_row( esc_html__( 'Highlights', 'designorbital-starter-blocks' ), array( '$95', '$120', '$150' ) ),
							dosb_price_pattern_row( esc_html__( 'Care treatment', 'designorbital-starter-blocks' ), array( '$25', '$30', '$35' ) ),
						)
					),
					'1em'
				)
			),
		),
		'single' => array(
			'title'   => __( 'Prices: one large price', 'designorbital-starter-blocks' ),
			'content' => dosb_price_pattern_switcher(
				__( 'Home size', 'designorbital-starter-blocks' ),
				array(
					array( 'label' => __( '1 bed', 'designorbital-starter-blocks' ) ),
					array( 'label' => __( '2 beds', 'designorbital-starter-blocks' ) ),
					array( 'label' => __( '3 beds', 'designorbital-starter-blocks' ) ),
				),
				dosb_price_pattern_group(
					dosb_price_pattern_card(
						dosb_price_pattern_stack( dosb_price_pattern_heading( esc_html__( 'Home cleaning', 'designorbital-starter-blocks' ), 3, '1.5em', 'center' ) . "\n\n" . dosb_price_pattern_text( esc_html__( 'One visit, all supplies included.', 'designorbital-starter-blocks' ), '0.9em', 'center' ) ) . "\n\n" .
						dosb_price_pattern_options() . "\n\n" .
						dosb_price_pattern_stack( dosb_price_pattern_price( array( '$89', '$119', '$149' ), '3.5em' ), '0', array(), 'center' ) . "\n\n" .
						dosb_price_pattern_button( esc_html__( 'Book a visit', 'designorbital-starter-blocks' ) ) . "\n\n" .
						dosb_price_pattern_text( esc_html__( 'Free to cancel up to 24 hours before.', 'designorbital-starter-blocks' ), '0.8em', 'center' )
					),
					array(
						'type'        => 'constrained',
						'contentSize' => '480px',
					)
				)
			),
		),
	);
}

/**
 * Registers the pattern category and the patterns, while the block is on.
 */
function dosb_register_price_patterns() {
	if ( in_array( 'designorbital-starter-blocks/price-switcher', dosb_get_disabled_blocks(), true ) ) {
		return;
	}

	register_block_pattern_category(
		'dosb-prices',
		array( 'label' => __( 'Prices', 'designorbital-starter-blocks' ) )
	);

	/**
	 * Filters the Price Switcher patterns.
	 *
	 * Other code can add designs.
	 *
	 * @param array[] $patterns Patterns keyed by name: `title` and `content`.
	 */
	$patterns = apply_filters( 'dosb_price_patterns', dosb_get_price_patterns() );

	foreach ( $patterns as $name => $pattern ) {
		register_block_pattern(
			'designorbital-starter-blocks/prices-' . $name,
			array(
				'title'         => $pattern['title'],
				'content'       => $pattern['content'],
				'categories'    => array( 'dosb-prices' ),
				'blockTypes'    => array( 'designorbital-starter-blocks/price-switcher' ),
				'viewportWidth' => 1100,
			)
		);
	}
}
add_action( 'init', 'dosb_register_price_patterns' );
