<?php
/**
 * WooCommerce integration: layout wrappers, catalogue filters, product fields.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

/* ---------------------------------------------------------------------
 * Layout and clean-up
 * ------------------------------------------------------------------- */

// The theme ships its own storefront styling.
add_filter( 'woocommerce_enqueue_styles', '__return_empty_array' );

remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );
remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );
remove_action( 'woocommerce_before_shop_loop', 'woocommerce_result_count', 20 );
remove_action( 'woocommerce_before_shop_loop', 'woocommerce_catalog_ordering', 30 );
remove_action( 'woocommerce_cart_collaterals', 'woocommerce_cross_sell_display' );

add_action(
	'woocommerce_before_main_content',
	function () {
		echo '<main id="main" class="qp-main"><div class="qp-container">';
	},
	10
);
add_action(
	'woocommerce_after_main_content',
	function () {
		echo '</div></main>';
	},
	10
);

add_filter(
	'woocommerce_breadcrumb_defaults',
	function ( $args ) {
		$args['delimiter']   = '<span class="qp-crumb-sep" aria-hidden="true">/</span>';
		$args['wrap_before'] = '<nav class="qp-breadcrumb" aria-label="' . esc_attr__( 'Breadcrumb', 'quraishi' ) . '">';
		$args['wrap_after']  = '</nav>';
		return $args;
	}
);

add_filter(
	'loop_shop_per_page',
	function () {
		return 12;
	}
);

add_filter(
	'woocommerce_output_related_products_args',
	function ( $args ) {
		$args['posts_per_page'] = 4;
		$args['columns']        = 4;
		return $args;
	}
);

// A catalogue with WhatsApp ordering: no coupons, shipping calculator or reviews.
add_filter( 'woocommerce_coupons_enabled', '__return_false' );
add_filter(
	'wc_shipping_enabled',
	function ( $enabled ) {
		return function_exists( 'qp_online_checkout' ) && qp_online_checkout() ? $enabled : false;
	}
);
add_filter( 'woocommerce_product_tabs', '__return_empty_array', 99 );

add_filter(
	'woocommerce_pagination_args',
	function ( $args ) {
		$args['prev_text'] = '&larr;';
		$args['next_text'] = '&rarr;';
		return $args;
	}
);

// Live cart count in the header (works with page caching).
add_filter(
	'woocommerce_add_to_cart_fragments',
	function ( $fragments ) {
		$fragments['span.qp-cart-count'] = qp_cart_count_html();
		return $fragments;
	}
);

/**
 * Cart count badge.
 */
function qp_cart_count_html() {
	$count = ( function_exists( 'WC' ) && WC()->cart ) ? WC()->cart->get_cart_contents_count() : 0;
	return sprintf( '<span class="qp-cart-count%s" aria-hidden="true">%d</span>', $count ? '' : ' is-empty', $count );
}

/* ---------------------------------------------------------------------
 * Catalogue filters (read-only GET parameters, sanitised before use)
 * ------------------------------------------------------------------- */

/**
 * Filter key => taxonomy.
 */
function qp_filter_taxonomies() {
	return array(
		'qp_cat'    => 'product_cat',
		'qp_brand'  => 'product_brand',
		'qp_gender' => 'pa_gender',
		'qp_family' => 'pa_fragrance-family',
		'qp_conc'   => 'pa_concentration',
	);
}

/**
 * Current value of a filter.
 *
 * @param string $key Filter key.
 */
function qp_filter_value( $key ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public catalogue filter, read only.
	return isset( $_GET[ $key ] ) ? sanitize_title( wp_unslash( $_GET[ $key ] ) ) : '';
}

add_action(
	'woocommerce_product_query',
	function ( $query ) {
		$tax_query = (array) $query->get( 'tax_query' );

		foreach ( qp_filter_taxonomies() as $key => $taxonomy ) {
			$slug = qp_filter_value( $key );
			if ( '' !== $slug && taxonomy_exists( $taxonomy ) ) {
				$tax_query[] = array(
					'taxonomy' => $taxonomy,
					'field'    => 'slug',
					'terms'    => $slug,
				);
			}
		}

		if ( qp_filter_value( 'qp_featured' ) ) {
			$tax_query[] = array(
				'taxonomy' => 'product_visibility',
				'field'    => 'name',
				'terms'    => 'featured',
			);
		}

		$query->set( 'tax_query', $tax_query );

		if ( qp_filter_value( 'qp_sale' ) ) {
			$query->set( 'post__in', array_merge( array( 0 ), wc_get_product_ids_on_sale() ) );
		}
	}
);

/**
 * Terms for a filter dropdown.
 *
 * @param string $taxonomy Taxonomy.
 * @return WP_Term[]
 */
function qp_filter_terms( $taxonomy ) {
	if ( ! taxonomy_exists( $taxonomy ) ) {
		return array();
	}
	$terms = get_terms(
		array(
			'taxonomy'   => $taxonomy,
			'hide_empty' => true,
			'exclude'    => 'product_cat' === $taxonomy ? array( (int) get_option( 'default_product_cat' ) ) : array(),
		)
	);
	return is_wp_error( $terms ) ? array() : $terms;
}

/**
 * Number of active catalogue filters (a price range counts once).
 */
function qp_active_filter_count() {
	$count = 0;
	// phpcs:disable WordPress.Security.NonceVerification.Recommended
	foreach ( array_merge( array_keys( qp_filter_taxonomies() ), array( 'qp_sale', 'qp_featured', 's' ) ) as $key ) {
		if ( isset( $_GET[ $key ] ) && '' !== $_GET[ $key ] ) {
			++$count;
		}
	}
	if ( ( isset( $_GET['min_price'] ) && '' !== $_GET['min_price'] ) || ( isset( $_GET['max_price'] ) && '' !== $_GET['max_price'] ) ) {
		++$count;
	}
	// phpcs:enable
	return $count;
}

/**
 * Whether any catalogue filter is active.
 */
function qp_has_active_filters() {
	return qp_active_filter_count() > 0;
}

/* ---------------------------------------------------------------------
 * Product helpers
 * ------------------------------------------------------------------- */

/**
 * Brand name of a product (WooCommerce Brands), or empty string.
 *
 * @param WC_Product $product Product.
 */
function qp_product_brand( $product ) {
	if ( ! taxonomy_exists( 'product_brand' ) ) {
		return '';
	}
	$terms = get_the_terms( $product->get_id(), 'product_brand' );
	if ( ! $terms || is_wp_error( $terms ) ) {
		return '';
	}
	return $terms[0]->name;
}

/**
 * Biggest discount percentage for a product, or 0.
 *
 * @param WC_Product $product Product.
 */
function qp_discount_percent( $product ) {
	if ( ! $product->is_on_sale() ) {
		return 0;
	}
	$best = 0;
	if ( $product->is_type( 'variable' ) ) {
		$prices = $product->get_variation_prices( true );
		foreach ( $prices['regular_price'] as $id => $regular ) {
			$sale = isset( $prices['sale_price'][ $id ] ) ? (float) $prices['sale_price'][ $id ] : 0;
			if ( (float) $regular > 0 && $sale < (float) $regular ) {
				$best = max( $best, round( ( (float) $regular - $sale ) / (float) $regular * 100 ) );
			}
		}
	} else {
		$regular = (float) $product->get_regular_price();
		$sale    = (float) $product->get_sale_price();
		if ( $regular > 0 && $sale < $regular ) {
			$best = round( ( $regular - $sale ) / $regular * 100 );
		}
	}
	return (int) $best;
}

/**
 * Perfume facts shown on the product page: label => value.
 *
 * @param WC_Product $product Product.
 * @return array<string,string>
 */
function qp_product_facts( $product ) {
	$facts = array(
		__( 'Concentration', 'quraishi' )    => $product->get_attribute( 'pa_concentration' ),
		__( 'Gender', 'quraishi' )           => $product->get_attribute( 'pa_gender' ),
		__( 'Fragrance family', 'quraishi' ) => $product->get_attribute( 'pa_fragrance-family' ),
	);
	if ( ! $product->is_type( 'variable' ) ) {
		$facts[ __( 'Size', 'quraishi' ) ] = $product->get_attribute( 'pa_size' );
	}
	return array_filter( $facts );
}

/**
 * Fragrance notes: label => text.
 *
 * @param WC_Product $product Product.
 * @return array<string,string>
 */
function qp_product_notes( $product ) {
	return array_filter(
		array(
			__( 'Top notes', 'quraishi' )    => (string) $product->get_meta( 'top_notes' ),
			__( 'Middle notes', 'quraishi' ) => (string) $product->get_meta( 'middle_notes' ),
			__( 'Base notes', 'quraishi' )   => (string) $product->get_meta( 'base_notes' ),
		)
	);
}

/**
 * Print a row of product cards.
 *
 * @param array $args eyebrow, title, url, query (wc_get_products args), class.
 * @return bool Whether anything was printed.
 */
function qp_product_row( $args ) {
	$args = wp_parse_args(
		$args,
		array(
			'eyebrow' => '',
			'title'   => '',
			'url'     => '',
			'query'   => array(),
			'class'   => '',
		)
	);

	$products = wc_get_products(
		wp_parse_args(
			$args['query'],
			array(
				'status'     => 'publish',
				'limit'      => 4,
				'visibility' => 'catalog',
				'orderby'    => 'date',
				'order'      => 'DESC',
			)
		)
	);

	if ( ! $products ) {
		return false;
	}

	echo '<section class="qp-section qp-row ' . esc_attr( $args['class'] ) . '"><div class="qp-container">';
	qp_section_head( $args['eyebrow'], $args['title'], $args['url'] );
	echo '<ul class="products qp-rail">';
	foreach ( $products as $row_product ) {
		$GLOBALS['post'] = get_post( $row_product->get_id() ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
		setup_postdata( $GLOBALS['post'] );
		wc_get_template_part( 'content', 'product' );
	}
	wp_reset_postdata();
	echo '</ul></div></section>';
	return true;
}

/* ---------------------------------------------------------------------
 * Fragrance note fields on the product edit screen
 * ------------------------------------------------------------------- */

/**
 * Note fields: meta key => label.
 */
function qp_note_fields() {
	return array(
		'top_notes'    => __( 'Top notes', 'quraishi' ),
		'middle_notes' => __( 'Middle notes', 'quraishi' ),
		'base_notes'   => __( 'Base notes', 'quraishi' ),
	);
}

add_action(
	'init',
	function () {
		foreach ( array_keys( qp_note_fields() ) as $key ) {
			register_post_meta(
				'product',
				$key,
				array(
					'type'              => 'string',
					'single'            => true,
					'show_in_rest'      => true,
					'sanitize_callback' => 'sanitize_text_field',
					'auth_callback'     => function () {
						return current_user_can( 'edit_products' );
					},
				)
			);
		}
	}
);

add_action(
	'woocommerce_product_options_general_product_data',
	function () {
		echo '<div class="options_group">';
		foreach ( qp_note_fields() as $key => $label ) {
			woocommerce_wp_text_input(
				array(
					'id'          => $key,
					'label'       => $label,
					'placeholder' => __( 'For example: Bergamot, Saffron, Rose', 'quraishi' ),
					'desc_tip'    => true,
					'description' => __( 'Separate notes with commas. Leave empty to hide.', 'quraishi' ),
				)
			);
		}
		echo '</div>';
	}
);

// WooCommerce verifies its own nonce and the edit capability before this action runs.
add_action(
	'woocommerce_admin_process_product_object',
	function ( $product ) {
		foreach ( array_keys( qp_note_fields() ) as $key ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Missing
			if ( isset( $_POST[ $key ] ) ) {
				// phpcs:ignore WordPress.Security.NonceVerification.Missing
				$product->update_meta_data( $key, sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) );
			}
		}
	}
);

/* ---------------------------------------------------------------------
 * Product page pieces
 * ------------------------------------------------------------------- */

/**
 * "Recommended fragrances": upsells chosen by the owner, otherwise other
 * perfumes from the same fragrance family.
 *
 * @param WC_Product $product  Product.
 * @param int[]      $exclude  Product IDs already shown.
 * @return WC_Product[]
 */
function qp_recommended_products( $product, $exclude = array() ) {
	$exclude[] = $product->get_id();
	$ids       = array_diff( $product->get_upsell_ids(), $exclude );

	if ( ! $ids && taxonomy_exists( 'pa_fragrance-family' ) ) {
		$families = wc_get_product_terms( $product->get_id(), 'pa_fragrance-family', array( 'fields' => 'slugs' ) );
		if ( $families ) {
			$ids = get_posts(
				array(
					'post_type'      => 'product',
					'post_status'    => 'publish',
					'posts_per_page' => 4,
					'fields'         => 'ids',
					'post__not_in'   => $exclude, // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_post__not_in
					'orderby'        => 'rand',
					'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
						array(
							'taxonomy' => 'pa_fragrance-family',
							'field'    => 'slug',
							'terms'    => $families,
						),
					),
				)
			);
		}
	}

	if ( ! $ids ) {
		return array();
	}

	return array_filter(
		array_map( 'wc_get_product', array_slice( array_values( $ids ), 0, 4 ) ),
		function ( $item ) {
			return $item && $item->is_visible();
		}
	);
}

// Quantity changes on the cart page are applied automatically by site.js,
// and the minus/plus buttons are added there too.
