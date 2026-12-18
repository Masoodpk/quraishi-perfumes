<?php
/**
 * Theme supports, menus, assets.
 *
 * @package Qureshi
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'after_setup_theme',
	function () {
		load_theme_textdomain( 'qureshi', QP_DIR . '/languages' );

		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
		add_theme_support(
			'custom-logo',
			array(
				'height'      => 120,
				'width'       => 480,
				'flex-height' => true,
				'flex-width'  => true,
			)
		);

		// WooCommerce.
		add_theme_support(
			'woocommerce',
			array(
				'thumbnail_image_width' => 600,
				'single_image_width'    => 1000,
				'product_grid'          => array(
					'default_rows'    => 4,
					'default_columns' => 4,
				),
			)
		);
		add_theme_support( 'wc-product-gallery-slider' );
		add_theme_support( 'wc-product-gallery-lightbox' );

		register_nav_menus(
			array(
				'primary'     => __( 'Main menu', 'qureshi' ),
				'footer_shop' => __( 'Footer: Shop', 'qureshi' ),
				'footer_help' => __( 'Footer: Help', 'qureshi' ),
			)
		);

		add_image_size( 'qp-hero', 1400, 1600, false );
		add_image_size( 'qp-banner', 1200, 900, true );
		add_image_size( 'qp-square', 600, 600, true );
	}
);

add_action(
	'wp_enqueue_scripts',
	function () {
		// phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- Google Fonts URL carries its own versioning.
		wp_enqueue_style( 'qp-fonts', 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&display=swap', array(), null );
		wp_enqueue_style( 'qp-main', QP_URI . '/assets/css/main.css', array(), QP_VERSION );

		$deps = array();
		if ( qp_has_woocommerce() ) {
			$deps = array( 'jquery', 'wc-cart-fragments' );
		}
		wp_enqueue_script( 'qp-site', QP_URI . '/assets/js/site.js', $deps, QP_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );

		wp_localize_script(
			'qp-site',
			'QP',
			array(
				'ajax'      => admin_url( 'admin-ajax.php' ),
				'waBase'    => 'https://wa.me/' . qp_wa_number(),
				'greeting'  => (string) qp_mod( 'wa_greeting' ),
				'currency'  => function_exists( 'get_woocommerce_currency_symbol' ) ? html_entity_decode( get_woocommerce_currency_symbol(), ENT_QUOTES, 'UTF-8' ) : '₹',
				'decimals'  => function_exists( 'wc_get_price_decimals' ) ? wc_get_price_decimals() : 0,
				'cartUrl'   => function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : '',
				'i18n'      => array(
					'intro'      => __( 'I would like to order the following perfume:', 'qureshi' ),
					'product'    => __( 'Product', 'qureshi' ),
					'size'       => __( 'Size', 'qureshi' ),
					'price'      => __( 'Price', 'qureshi' ),
					'quantity'   => __( 'Quantity', 'qureshi' ),
					'link'       => __( 'Product link', 'qureshi' ),
					'closing'    => __( 'Please share the ordering and delivery details.', 'qureshi' ),
					'choose'     => __( 'Please choose a size first.', 'qureshi' ),
					'added'      => __( 'Added to your cart', 'qureshi' ),
					'viewCart'   => __( 'View cart', 'qureshi' ),
					'subscribed' => __( 'Thank you. You are on the list.', 'qureshi' ),
					'error'      => __( 'Something went wrong. Please try again.', 'qureshi' ),
				),
			)
		);
	}
);

// Faster font loading.
add_filter(
	'wp_resource_hints',
	function ( $urls, $relation ) {
		if ( 'preconnect' === $relation ) {
			$urls[] = array(
				'href'        => 'https://fonts.gstatic.com',
				'crossorigin' => 'anonymous',
			);
			$urls[] = array( 'href' => 'https://fonts.googleapis.com' );
		}
		return $urls;
	},
	10,
	2
);

// Trim front-end weight that a catalogue site does not need.
add_action(
	'init',
	function () {
		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
		remove_action( 'wp_head', 'wp_generator' );
		remove_action( 'wp_head', 'rsd_link' );
		remove_action( 'wp_head', 'wlwmanifest_link' );
	}
);

add_filter( 'the_generator', '__return_empty_string' );

add_filter(
	'body_class',
	function ( $classes ) {
		if ( is_front_page() ) {
			$classes[] = 'qp-home';
		}
		return $classes;
	}
);

/**
 * Menu shown when no menu has been assigned yet.
 */
function qp_fallback_menu() {
	echo '<ul class="qp-menu">';
	printf( '<li><a href="%s">%s</a></li>', esc_url( home_url( '/' ) ), esc_html__( 'Home', 'qureshi' ) );
	printf( '<li><a href="%s">%s</a></li>', esc_url( qp_shop_url() ), esc_html__( 'Shop', 'qureshi' ) );
	echo '</ul>';
}

/**
 * Shortcut in the dashboard so the owner finds every shop setting in one place.
 */
add_action(
	'admin_menu',
	function () {
		add_menu_page(
			__( 'Shop Settings', 'qureshi' ),
			__( 'Shop Settings', 'qureshi' ),
			'edit_theme_options',
			'customize.php?autofocus[panel]=qp_panel',
			'',
			'dashicons-store',
			3
		);
	}
);
