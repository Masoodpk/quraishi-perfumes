<?php
/**
 * Theme supports, menus, assets.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'after_setup_theme',
	function () {
		load_theme_textdomain( 'quraishi', QP_DIR . '/languages' );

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
				'primary'     => __( 'Main menu', 'quraishi' ),
				'footer_shop' => __( 'Footer: Shop', 'quraishi' ),
				'footer_help' => __( 'Footer: Help', 'quraishi' ),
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
					'intro'      => __( 'I would like to order the following perfume:', 'quraishi' ),
					'product'    => __( 'Product', 'quraishi' ),
					'size'       => __( 'Size', 'quraishi' ),
					'price'      => __( 'Price', 'quraishi' ),
					'quantity'   => __( 'Quantity', 'quraishi' ),
					'link'       => __( 'Product link', 'quraishi' ),
					'closing'    => __( 'Please share the ordering and delivery details.', 'quraishi' ),
					'choose'     => __( 'Please choose a size first.', 'quraishi' ),
					'soldOut'    => __( 'Sold out', 'quraishi' ),
					'added'      => __( 'Added to your cart', 'quraishi' ),
					'viewCart'   => __( 'View cart', 'quraishi' ),
					'subscribed' => __( 'Thank you. You are on the list.', 'quraishi' ),
					'error'      => __( 'Something went wrong. Please try again.', 'quraishi' ),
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
	printf( '<li><a href="%s">%s</a></li>', esc_url( home_url( '/' ) ), esc_html__( 'Home', 'quraishi' ) );
	printf( '<li><a href="%s">%s</a></li>', esc_url( qp_shop_url() ), esc_html__( 'Shop', 'quraishi' ) );
	echo '</ul>';
}

/**
 * Shortcut in the dashboard so the owner finds every shop setting in one place.
 */
add_action(
	'admin_menu',
	function () {
		add_menu_page(
			__( 'Shop Settings', 'quraishi' ),
			__( 'Shop Settings', 'quraishi' ),
			'edit_theme_options',
			'customize.php?autofocus[panel]=qp_panel',
			'',
			'dashicons-store',
			3
		);
	}
);

/**
 * Browser tab and home-screen icons from the Quraishi "Q" mark, until the
 * owner sets a Site Icon in Shop Settings → Site Identity.
 */
add_action(
	'wp_head',
	function () {
		if ( has_site_icon() ) {
			return;
		}
		printf( '<link rel="icon" href="%s" sizes="32x32">' . "\n", esc_url( qp_brand_img( 'icon-32.png' ) ) );
		printf( '<link rel="icon" href="%s" sizes="512x512">' . "\n", esc_url( qp_brand_img( 'icon-512.png' ) ) );
		printf( '<link rel="apple-touch-icon" href="%s">' . "\n", esc_url( qp_brand_img( 'icon-180.png' ) ) );
	},
	5
);

/**
 * The owner's login page shows the shop logo instead of the WordPress one.
 */
add_action(
	'login_enqueue_scripts',
	function () {
		list( $url, $w, $h ) = qp_logo_src();
		$height              = 70;
		$width               = (int) round( $w * $height / max( 1, $h ) );
		printf(
			'<style>body.login{background:#0c0b0a}body.login div#login h1 a{background-image:url(%1$s);background-size:contain;background-position:center;background-repeat:no-repeat;width:%2$dpx;max-width:100%%;height:%3$dpx}.login #nav a,.login #backtoblog a,.login .privacy-policy-link{color:#d9c08a!important}</style>',
			esc_url( $url ),
			(int) $width,
			(int) $height
		);
	}
);
add_filter( 'login_headerurl', fn() => home_url( '/' ) );
add_filter( 'login_headertext', fn() => get_bloginfo( 'name' ) );
