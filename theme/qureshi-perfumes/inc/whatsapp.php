<?php
/**
 * WhatsApp ordering. The site never takes payment and never claims an order
 * was sent: it only opens WhatsApp with a pre-filled message that the
 * customer sends themselves.
 *
 * @package Qureshi
 */

defined( 'ABSPATH' ) || exit;

/* ---------------------------------------------------------------------
 * Message builders
 * ------------------------------------------------------------------- */

/**
 * Size text for a simple product or a cart line.
 *
 * @param WC_Product $product   Product or variation.
 * @param array      $variation Cart item variation data (attribute_xxx => value).
 */
function qp_size_text( $product, $variation = array() ) {
	$parts = array();

	if ( $variation ) {
		foreach ( $variation as $key => $value ) {
			if ( '' === $value ) {
				continue;
			}
			$taxonomy = str_replace( 'attribute_', '', $key );
			if ( taxonomy_exists( $taxonomy ) ) {
				$term = get_term_by( 'slug', $value, $taxonomy );
				if ( $term ) {
					$value = $term->name;
				}
			}
			$parts[] = $value;
		}
	} elseif ( $product->is_type( 'variation' ) ) {
		$parts = array_filter( array_map( 'strval', array_values( $product->get_attributes() ) ) );
	} else {
		$size = $product->get_attribute( 'pa_size' );
		if ( $size ) {
			$parts[] = $size;
		}
	}

	return implode( ', ', $parts );
}

/**
 * Order message for one product (used by product cards; the product page
 * builds the same message in JavaScript so it can follow size and quantity).
 *
 * @param WC_Product $product Product.
 * @param int        $qty     Quantity.
 */
function qp_product_wa_message( $product, $qty = 1 ) {
	$lines   = array();
	$lines[] = (string) qp_mod( 'wa_greeting' );
	$lines[] = '';
	$lines[] = __( 'I would like to order the following perfume:', 'qureshi' );
	$lines[] = '';
	$lines[] = __( 'Product', 'qureshi' ) . ': ' . wp_strip_all_tags( $product->get_name() );

	$size = qp_size_text( $product );
	if ( $size ) {
		$lines[] = __( 'Size', 'qureshi' ) . ': ' . $size;
	}

	if ( $product->is_type( 'variable' ) ) {
		$min = $product->get_variation_price( 'min', true );
		$max = $product->get_variation_price( 'max', true );
		if ( '' !== $min ) {
			$lines[] = __( 'Price', 'qureshi' ) . ': ' . ( $min === $max ? qp_plain_price( $min ) : qp_plain_price( $min ) . ' - ' . qp_plain_price( $max ) );
		}
	} elseif ( '' !== $product->get_price() ) {
		$lines[] = __( 'Price', 'qureshi' ) . ': ' . qp_plain_price( wc_get_price_to_display( $product ) );
	}

	$lines[] = __( 'Quantity', 'qureshi' ) . ': ' . max( 1, (int) $qty );
	$lines[] = __( 'Product link', 'qureshi' ) . ': ' . $product->get_permalink();
	$lines[] = '';
	$lines[] = __( 'Please share the ordering and delivery details.', 'qureshi' );

	return implode( "\n", $lines );
}

/**
 * Order message for the whole cart.
 */
function qp_cart_wa_message() {
	if ( ! WC()->cart || WC()->cart->is_empty() ) {
		return '';
	}

	$lines   = array();
	$lines[] = (string) qp_mod( 'wa_greeting' );
	$lines[] = '';
	$lines[] = __( 'I would like to order these products:', 'qureshi' );
	$lines[] = '';

	$n = 1;
	foreach ( WC()->cart->get_cart() as $item ) {
		$product = isset( $item['data'] ) ? $item['data'] : null;
		if ( ! $product || ! $product->exists() || $item['quantity'] < 1 ) {
			continue;
		}
		$parent = $product->is_type( 'variation' ) ? wc_get_product( $product->get_parent_id() ) : $product;
		$name   = wp_strip_all_tags( $parent ? $parent->get_name() : $product->get_name() );
		$bits   = array( $name );
		$size   = qp_size_text( $product, isset( $item['variation'] ) ? $item['variation'] : array() );
		if ( $size ) {
			$bits[] = $size;
		}
		$bits[] = qp_plain_price( wc_get_price_to_display( $product ) );
		/* translators: %d: quantity */
		$bits[] = sprintf( __( 'Qty %d', 'qureshi' ), $item['quantity'] );

		$lines[] = $n . '. ' . implode( ' - ', $bits );
		++$n;
	}

	$lines[] = '';
	$lines[] = __( 'Total', 'qureshi' ) . ': ' . qp_plain_price( WC()->cart->get_total( 'edit' ) );
	$lines[] = '';
	$lines[] = __( 'Please confirm availability and delivery details.', 'qureshi' );

	return implode( "\n", $lines );
}

/* ---------------------------------------------------------------------
 * Buttons
 * ------------------------------------------------------------------- */

/**
 * Product page button. site.js reads the data attributes, the chosen size
 * and the quantity, then opens WhatsApp.
 *
 * @param WC_Product $product Product.
 * @param string     $class   Extra classes.
 */
function qp_single_wa_button( $product, $class = '' ) {
	printf(
		'<a class="qp-btn qp-btn--wa qp-wa-order %1$s" href="%2$s" target="_blank" rel="noopener" data-name="%3$s" data-url="%4$s" data-price="%5$s" data-size="%6$s" data-type="%7$s">%8$s<span>%9$s</span></a>',
		esc_attr( $class ),
		esc_attr( qp_wa_url( qp_product_wa_message( $product ) ) ),
		esc_attr( wp_strip_all_tags( $product->get_name() ) ),
		esc_url( $product->get_permalink() ),
		esc_attr( '' !== $product->get_price() ? wc_get_price_to_display( $product ) : '' ),
		esc_attr( qp_size_text( $product ) ),
		esc_attr( $product->get_type() ),
		qp_icon( 'whatsapp', 20 ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		esc_html__( 'Order via WhatsApp', 'qureshi' )
	);
}

// Cart page: replace "Proceed to checkout" with the WhatsApp order button.
remove_action( 'woocommerce_proceed_to_checkout', 'woocommerce_button_proceed_to_checkout', 20 );
add_action(
	'woocommerce_proceed_to_checkout',
	function () {
		$message = qp_cart_wa_message();
		if ( '' === $message ) {
			return;
		}
		printf(
			'<a class="qp-btn qp-btn--wa qp-btn--block qp-wa-cart" href="%s" target="_blank" rel="noopener">%s<span>%s</span></a>',
			esc_attr( qp_wa_url( $message ) ),
			qp_icon( 'whatsapp', 20 ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			esc_html__( 'Order all via WhatsApp', 'qureshi' )
		);
		echo '<p class="qp-cart-help">' . esc_html__( 'WhatsApp opens with your order written out. Press send there to place it. We confirm availability, payment and delivery in the chat.', 'qureshi' ) . '</p>';
		printf(
			'<p class="qp-cart-after" hidden>%s <a href="%s">%s</a></p>',
			esc_html__( 'Your cart is saved here until you clear it.', 'qureshi' ),
			esc_url( wp_nonce_url( add_query_arg( 'qp_clear_cart', '1', wc_get_cart_url() ), 'qp_clear_cart' ) ),
			esc_html__( 'Clear cart', 'qureshi' )
		);
	},
	20
);

// "Clear cart" link (nonce protected).
add_action(
	'template_redirect',
	function () {
		if ( ! isset( $_GET['qp_clear_cart'] ) ) {
			return;
		}
		$nonce = isset( $_GET['_wpnonce'] ) ? sanitize_text_field( wp_unslash( $_GET['_wpnonce'] ) ) : '';
		if ( wp_verify_nonce( $nonce, 'qp_clear_cart' ) && WC()->cart ) {
			WC()->cart->empty_cart();
		}
		wp_safe_redirect( wc_get_cart_url() );
		exit;
	}
);

// Floating WhatsApp button on every page.
add_action(
	'wp_footer',
	function () {
		printf(
			'<a class="qp-float" href="%s" target="_blank" rel="noopener" aria-label="%s">%s</a>',
			esc_attr( qp_wa_url( (string) qp_mod( 'wa_general' ) ) ),
			esc_attr__( 'Chat with us on WhatsApp', 'qureshi' ),
			qp_icon( 'whatsapp', 28 ) // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		);
	},
	5
);

/* ---------------------------------------------------------------------
 * No online checkout or payments
 * ------------------------------------------------------------------- */

add_filter( 'woocommerce_available_payment_gateways', '__return_empty_array', 999 );
add_filter( 'woocommerce_cart_needs_payment', '__return_false' );
add_filter( 'woocommerce_cart_needs_shipping', '__return_false' );

add_action(
	'template_redirect',
	function () {
		if ( function_exists( 'is_checkout' ) && is_checkout() ) {
			wp_safe_redirect( wc_get_cart_url() );
			exit;
		}
		if ( function_exists( 'is_account_page' ) && is_account_page() && ! is_user_logged_in() ) {
			wp_safe_redirect( home_url( '/' ) );
			exit;
		}
	}
);

// Orders are never created through the Store API either.
add_filter(
	'rest_pre_dispatch',
	function ( $result, $server, $request ) {
		if ( 0 === strpos( $request->get_route(), '/wc/store' ) && false !== strpos( $request->get_route(), '/checkout' ) ) {
			return new WP_Error( 'qp_no_checkout', __( 'Online checkout is not available. Please order via WhatsApp.', 'qureshi' ), array( 'status' => 403 ) );
		}
		return $result;
	},
	10,
	3
);
