<?php
/**
 * WhatsApp ordering. The site never takes payment and never claims an order
 * was sent: it only opens WhatsApp with a pre-filled message that the
 * customer sends themselves.
 *
 * @package Quraishi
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
	$lines[] = __( 'I would like to order the following perfume:', 'quraishi' );
	$lines[] = '';
	$lines[] = __( 'Product', 'quraishi' ) . ': ' . wp_strip_all_tags( $product->get_name() );

	$size = qp_size_text( $product );
	if ( $size ) {
		$lines[] = __( 'Size', 'quraishi' ) . ': ' . $size;
	}

	if ( $product->is_type( 'variable' ) ) {
		$min = $product->get_variation_price( 'min', true );
		$max = $product->get_variation_price( 'max', true );
		if ( '' !== $min ) {
			$lines[] = __( 'Price', 'quraishi' ) . ': ' . ( $min === $max ? qp_plain_price( $min ) : qp_plain_price( $min ) . ' - ' . qp_plain_price( $max ) );
		}
	} elseif ( '' !== $product->get_price() ) {
		$lines[] = __( 'Price', 'quraishi' ) . ': ' . qp_plain_price( wc_get_price_to_display( $product ) );
	}

	$lines[] = __( 'Quantity', 'quraishi' ) . ': ' . max( 1, (int) $qty );
	$lines[] = __( 'Product link', 'quraishi' ) . ': ' . $product->get_permalink();
	$lines[] = '';
	$lines[] = __( 'Please share the ordering and delivery details.', 'quraishi' );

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
	$lines[] = __( 'I would like to order these products:', 'quraishi' );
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
		$bits[] = sprintf( __( 'Qty %d', 'quraishi' ), $item['quantity'] );

		$lines[] = $n . '. ' . implode( ' - ', $bits );
		++$n;
	}

	$lines[] = '';
	$lines[] = __( 'Total', 'quraishi' ) . ': ' . qp_plain_price( WC()->cart->get_total( 'edit' ) );
	$lines[] = '';
	$lines[] = __( 'Please confirm availability and delivery details.', 'quraishi' );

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
		esc_html__( 'Order via WhatsApp', 'quraishi' )
	);
}

/**
 * "Order all via WhatsApp" button for the cart.
 *
 * @param string $class Extra classes.
 */
function qp_cart_wa_button( $class = '' ) {
	$message = qp_cart_wa_message();
	if ( '' === $message ) {
		return;
	}
	printf(
		'<a class="qp-btn qp-btn--wa qp-wa-cart %s" href="%s" target="_blank" rel="noopener">%s<span>%s</span></a>',
		esc_attr( $class ),
		esc_attr( qp_wa_url( $message ) ),
		qp_icon( 'whatsapp', 20 ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		esc_html__( 'Order all via WhatsApp', 'quraishi' )
	);
}

// Cart page: WhatsApp ordering (plus online checkout when that mode is on).
remove_action( 'woocommerce_proceed_to_checkout', 'woocommerce_button_proceed_to_checkout', 20 );
add_action(
	'woocommerce_proceed_to_checkout',
	function () {
		if ( '' === qp_cart_wa_message() ) {
			return;
		}
		if ( qp_online_checkout() ) {
			printf(
				'<a class="qp-btn qp-btn--dark qp-btn--block checkout-button" href="%s">%s</a>',
				esc_url( wc_get_checkout_url() ),
				esc_html__( 'Checkout and pay online', 'quraishi' )
			);
		}
		qp_cart_wa_button( 'qp-btn--block' );
		echo '<p class="qp-cart-help">' . esc_html__( 'WhatsApp opens with your order written out. Press send there to place it. We confirm availability, payment and delivery in the chat.', 'quraishi' ) . '</p>';
		printf(
			'<p class="qp-cart-after" hidden>%s <a href="%s">%s</a></p>',
			esc_html__( 'Your cart is saved here until you clear it.', 'quraishi' ),
			esc_url( wp_nonce_url( add_query_arg( 'qp_clear_cart', '1', wc_get_cart_url() ), 'qp_clear_cart' ) ),
			esc_html__( 'Clear cart', 'quraishi' )
		);
	},
	20
);

// Phones: a bar with item count, total and the order button stays at the
// bottom of the cart. It sits inside the totals box, so WooCommerce
// refreshes it with the totals whenever a quantity changes.
add_action(
	'woocommerce_after_cart_totals',
	function () {
		if ( ! WC()->cart || WC()->cart->is_empty() ) {
			return;
		}
		$count = WC()->cart->get_cart_contents_count();
		echo '<div class="qp-cartbar" data-qp-cartbar>';
		echo '<div class="qp-cartbar__info">';
		/* translators: %d: number of items */
		echo '<span class="qp-cartbar__count">' . esc_html( sprintf( _n( '%d item', '%d items', $count, 'quraishi' ), $count ) ) . '</span>';
		echo '<span class="qp-cartbar__total">' . wp_kses_post( WC()->cart->get_total() ) . '</span>';
		echo '</div>';
		if ( qp_online_checkout() ) {
			printf(
				'<a class="qp-btn qp-btn--dark qp-btn--sm" href="%s">%s</a>',
				esc_url( wc_get_checkout_url() ),
				esc_html__( 'Checkout', 'quraishi' )
			);
		} else {
			qp_cart_wa_button( 'qp-btn--sm' );
		}
		echo '</div>';
	}
);

// A clear way back to the shop from the cart.
add_action(
	'woocommerce_before_cart',
	function () {
		printf(
			'<a class="qp-backlink" href="%s"><span aria-hidden="true">&larr;</span> %s</a>',
			esc_url( qp_shop_url() ),
			esc_html__( 'Continue shopping', 'quraishi' )
		);
	},
	5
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
			esc_attr__( 'Chat with us on WhatsApp', 'quraishi' ),
			qp_icon( 'whatsapp', 28 ) // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		);
	},
	5
);

/* ---------------------------------------------------------------------
 * Ordering mode: WhatsApp only (default), or WhatsApp plus online checkout
 * ------------------------------------------------------------------- */

/**
 * Whether online checkout is on. Needs the "WhatsApp and online payment"
 * setting AND at least one payment method enabled in WooCommerce, so the
 * shop can never show a checkout that cannot take payment.
 */
function qp_online_checkout() {
	static $busy = false;
	if ( $busy || 'both' !== qp_mod( 'order_mode' ) || ! function_exists( 'WC' ) || ! did_action( 'woocommerce_init' ) ) {
		return false;
	}
	$busy  = true;
	$found = false;
	foreach ( WC()->payment_gateways()->payment_gateways() as $gateway ) {
		if ( 'yes' === $gateway->enabled ) {
			$found = true;
			break;
		}
	}
	$busy = false;
	return $found;
}

add_filter(
	'woocommerce_available_payment_gateways',
	function ( $gateways ) {
		return qp_online_checkout() ? $gateways : array();
	},
	999
);
add_filter(
	'woocommerce_cart_needs_payment',
	function ( $needs ) {
		return qp_online_checkout() ? $needs : false;
	}
);
add_filter(
	'woocommerce_cart_needs_shipping',
	function ( $needs ) {
		return qp_online_checkout() ? $needs : false;
	}
);

add_action(
	'template_redirect',
	function () {
		if ( function_exists( 'is_checkout' ) && is_checkout() && ! qp_online_checkout() ) {
			wp_safe_redirect( wc_get_cart_url() );
			exit;
		}
		if ( function_exists( 'is_account_page' ) && is_account_page() && ! is_user_logged_in() ) {
			wp_safe_redirect( home_url( '/' ) );
			exit;
		}
	}
);

// In WhatsApp-only mode, orders are never created through the Store API either.
add_filter(
	'rest_pre_dispatch',
	function ( $result, $server, $request ) {
		if ( ! qp_online_checkout() && 0 === strpos( $request->get_route(), '/wc/store' ) && false !== strpos( $request->get_route(), '/checkout' ) ) {
			return new WP_Error( 'qp_no_checkout', __( 'Online checkout is not available. Please order via WhatsApp.', 'quraishi' ), array( 'status' => 403 ) );
		}
		return $result;
	},
	10,
	3
);
