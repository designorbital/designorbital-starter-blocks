<?php
/**
 * Product Colors block: where a product's colors come from.
 *
 * A color belongs to a value of a product attribute, such as "Sand" of the
 * attribute "Color". WooCommerce has its own color and image swatches for
 * attribute values (an option that is off by default); those are used first.
 * Every other attribute gets a color field on its values' screens, saved in
 * the `dosb_color` term meta.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Returns whether the block is in use: WooCommerce is active and the block is
 * not switched off.
 *
 * @return bool Whether the block is available.
 */
function dosb_has_product_colors() {
	return class_exists( 'WooCommerce' )
		&& ! in_array( 'designorbital-starter-blocks/product-colors', dosb_get_disabled_blocks(), true );
}

/**
 * Returns the color or image of an attribute value.
 *
 * `color` and `image` are WooCommerce's own term meta.
 *
 * @param WP_Term $term Attribute value.
 * @return array|null The value's `name`, `slug`, `color` and `image`, or null without either.
 */
function dosb_get_term_color( $term ) {
	$image_id = absint( get_term_meta( $term->term_id, 'image', true ) );
	$image    = $image_id ? wp_get_attachment_image_url( $image_id, 'thumbnail' ) : '';
	$color    = '';

	foreach ( array( 'color', 'dosb_color' ) as $key ) {
		$value = get_term_meta( $term->term_id, $key, true );

		if ( ! $color && is_string( $value ) ) {
			$color = (string) sanitize_hex_color( $value );
		}
	}

	if ( ! $image && ! $color ) {
		return null;
	}

	return array(
		'name'  => html_entity_decode( $term->name, ENT_QUOTES, 'UTF-8' ),
		'slug'  => $term->slug,
		'color' => $color,
		'image' => (string) $image,
	);
}

/**
 * Sorts attribute values the way the attribute is set to in WooCommerce.
 *
 * @param WP_Term[] $terms    Attribute values, by name.
 * @param string    $taxonomy Attribute taxonomy.
 * @return WP_Term[] Sorted values.
 */
function dosb_sort_product_terms( $terms, $taxonomy ) {
	$orderby = wc_attribute_orderby( $taxonomy );

	if ( 'name' === $orderby ) {
		return $terms;
	}

	usort(
		$terms,
		static function ( $a, $b ) use ( $orderby ) {
			if ( 'id' === $orderby ) {
				return $a->term_id <=> $b->term_id;
			}

			if ( 'name_num' === $orderby ) {
				return (float) $a->name <=> (float) $b->name;
			}

			return (int) get_term_meta( $a->term_id, 'order', true ) <=> (int) get_term_meta( $b->term_id, 'order', true );
		}
	);

	return $terms;
}

/**
 * Returns a product's attributes whose values have colors.
 *
 * Reads the terms WordPress has already loaded with the product, so a page of
 * products does not need a query for each one.
 *
 * @param int    $product_id Product ID.
 * @param string $attribute  Only this attribute taxonomy, or an empty string for all.
 * @return array[] Arrays with `attribute`, `variation` (whether the shopper
 *                 picks a value when buying) and `colors`, in the product's own order.
 */
function dosb_get_product_colors( $product_id, $attribute = '' ) {
	$product = $product_id && function_exists( 'wc_get_product' ) ? wc_get_product( $product_id ) : null;
	$groups  = array();

	if ( ! $product ) {
		return $groups;
	}

	foreach ( $product->get_attributes() as $item ) {
		if ( ! $item instanceof WC_Product_Attribute || ! $item->is_taxonomy() ) {
			continue;
		}

		$taxonomy = $item->get_name();

		// An attribute the shop hides on the product page stays hidden here.
		if ( ( $attribute && $attribute !== $taxonomy ) || ( ! $item->get_visible() && ! $item->get_variation() ) ) {
			continue;
		}

		$terms = get_the_terms( $product->get_id(), $taxonomy );

		if ( ! is_array( $terms ) ) {
			continue;
		}

		$colors = array_values( array_filter( array_map( 'dosb_get_term_color', dosb_sort_product_terms( $terms, $taxonomy ) ) ) );

		if ( $colors ) {
			$groups[] = array(
				'attribute' => $taxonomy,
				'variation' => $product->is_type( 'variable' ) && $item->get_variation(),
				'colors'    => $colors,
			);
		}
	}

	return $groups;
}

/**
 * Adds the colors to products in the REST API, for the editor only.
 */
function dosb_register_product_colors_field() {
	if ( ! dosb_has_product_colors() ) {
		return;
	}

	register_rest_field(
		'product',
		'dosb_colors',
		array(
			'get_callback' => static function ( $product, $field, $request ) {
				return 'edit' === $request['context'] ? dosb_get_product_colors( (int) $product['id'] ) : array();
			},
			'schema'       => array(
				'description' => __( 'The product\'s attributes whose values have colors.', 'designorbital-starter-blocks' ),
				'type'        => 'array',
				'context'     => array( 'edit' ),
				'readonly'    => true,
				'items'       => array(
					'type'       => 'object',
					'properties' => array(
						'attribute' => array( 'type' => 'string' ),
						'variation' => array( 'type' => 'boolean' ),
						'colors'    => array(
							'type'  => 'array',
							'items' => array(
								'type'       => 'object',
								'properties' => array(
									'name'  => array( 'type' => 'string' ),
									'slug'  => array( 'type' => 'string' ),
									'color' => array( 'type' => 'string' ),
									'image' => array( 'type' => 'string' ),
								),
							),
						),
					),
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'dosb_register_product_colors_field' );

/**
 * Passes the shop's attributes to the block's settings.
 */
function dosb_enqueue_product_colors_data() {
	if ( ! dosb_has_product_colors() ) {
		return;
	}

	$attributes = array();

	foreach ( wc_get_attribute_taxonomies() as $attribute ) {
		$attributes[] = array(
			'label' => $attribute->attribute_label ? $attribute->attribute_label : $attribute->attribute_name,
			'value' => wc_attribute_taxonomy_name( $attribute->attribute_name ),
		);
	}

	wp_add_inline_script(
		'designorbital-starter-blocks-product-colors-editor-script',
		'window.dosbProductColors = ' . wp_json_encode(
			array(
				'productAttributes' => $attributes,
				// phpcs:ignore WordPress.WP.Capabilities.Unknown -- WooCommerce's capability.
				'attributesUrl'     => current_user_can( 'manage_product_terms' ) ? admin_url( 'edit.php?post_type=product&page=product_attributes' ) : '',
			)
		) . ';',
		'before'
	);
}
add_action( 'enqueue_block_editor_assets', 'dosb_enqueue_product_colors_data' );

/**
 * Adds the color field to the attribute values that have no WooCommerce swatch.
 */
function dosb_add_term_color_fields() {
	if ( ! dosb_has_product_colors() ) {
		return;
	}

	foreach ( wc_get_attribute_taxonomies() as $attribute ) {
		if ( 'wc-visual' === $attribute->attribute_type ) {
			continue;
		}

		$taxonomy = wc_attribute_taxonomy_name( $attribute->attribute_name );

		add_action( $taxonomy . '_add_form_fields', 'dosb_render_add_term_color' );
		add_action( $taxonomy . '_edit_form_fields', 'dosb_render_edit_term_color' );
	}
}
add_action( 'admin_init', 'dosb_add_term_color_fields' );

/**
 * Prints the color field and its help text.
 *
 * @param string $color Saved color.
 */
function dosb_render_term_color_input( $color ) {
	wp_nonce_field( 'dosb_term_color', 'dosb_term_color_nonce', false );
	?>
	<input type="text" id="dosb-term-color" name="dosb_term_color" class="dosb-term-color" value="<?php echo esc_attr( $color ); ?>" aria-describedby="dosb-term-color-help">
	<p class="description" id="dosb-term-color-help"><?php esc_html_e( 'The Product Colors block shows this color as a dot. Leave it empty when the value is not a color.', 'designorbital-starter-blocks' ); ?></p>
	<?php
}

/**
 * Prints the color field on the "Add new" form.
 */
function dosb_render_add_term_color() {
	?>
	<div class="form-field">
		<label for="dosb-term-color"><?php esc_html_e( 'Color', 'designorbital-starter-blocks' ); ?></label>
		<?php dosb_render_term_color_input( '' ); ?>
	</div>
	<?php
}

/**
 * Prints the color field on the edit form.
 *
 * @param WP_Term $term Attribute value.
 */
function dosb_render_edit_term_color( $term ) {
	?>
	<tr class="form-field">
		<th scope="row"><label for="dosb-term-color"><?php esc_html_e( 'Color', 'designorbital-starter-blocks' ); ?></label></th>
		<td><?php dosb_render_term_color_input( (string) get_term_meta( $term->term_id, 'dosb_color', true ) ); ?></td>
	</tr>
	<?php
}

/**
 * Loads WordPress's color picker on the attribute values' screens.
 */
function dosb_enqueue_term_color_picker() {
	$screen = get_current_screen();

	if ( ! $screen || 0 !== strpos( (string) $screen->taxonomy, 'pa_' ) || ! has_action( $screen->taxonomy . '_edit_form_fields', 'dosb_render_edit_term_color' ) ) {
		return;
	}

	wp_enqueue_style( 'wp-color-picker' );
	wp_enqueue_script( 'wp-color-picker' );
	// WordPress adds a value without reloading the page, so the picker is emptied for the next one.
	wp_add_inline_script(
		'wp-color-picker',
		"jQuery( function ( $ ) {
			$( '.dosb-term-color' ).wpColorPicker();
			$( document ).on( 'ajaxSuccess', function ( event, xhr, settings ) {
				if ( typeof settings.data === 'string' && settings.data.indexOf( 'action=add-tag' ) !== -1 && ! $( '#ajax-response .error' ).length ) {
					$( '#addtag .wp-picker-clear' ).trigger( 'click' );
				}
			} );
		} );"
	);
}
add_action( 'admin_enqueue_scripts', 'dosb_enqueue_term_color_picker' );

/**
 * Saves the color of an attribute value.
 *
 * @param int $term_id Term ID.
 */
function dosb_save_term_color( $term_id ) {
	if (
		! isset( $_POST['dosb_term_color'], $_POST['dosb_term_color_nonce'] )
		|| ! wp_verify_nonce( sanitize_key( $_POST['dosb_term_color_nonce'] ), 'dosb_term_color' )
		|| ! current_user_can( 'edit_term', $term_id )
	) {
		return;
	}

	$color = sanitize_hex_color( sanitize_text_field( wp_unslash( $_POST['dosb_term_color'] ) ) );

	if ( $color ) {
		update_term_meta( $term_id, 'dosb_color', $color );
	} else {
		delete_term_meta( $term_id, 'dosb_color' );
	}
}
add_action( 'created_term', 'dosb_save_term_color' );
add_action( 'edited_term', 'dosb_save_term_color' );
