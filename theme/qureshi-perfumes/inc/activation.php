<?php
/**
 * One-time shop setup: currency, categories, perfume attributes, pages and
 * menus. Runs once after the theme and WooCommerce are both active. It only
 * creates what is missing and never overwrites the owner's content.
 *
 * @package Qureshi
 */

defined( 'ABSPATH' ) || exit;

const QP_SETUP_VERSION = '1';

add_action(
	'admin_init',
	function () {
		if ( get_option( 'qp_setup_version' ) === QP_SETUP_VERSION ) {
			return;
		}
		if ( ! qp_has_woocommerce() || ! current_user_can( 'manage_options' ) || wp_doing_ajax() ) {
			return;
		}
		qp_run_setup();
		update_option( 'qp_setup_version', QP_SETUP_VERSION );
	},
	20
);

/**
 * Starter product categories: name => slug.
 */
function qp_starter_categories() {
	return array(
		"Men's Perfumes"    => 'mens-perfumes',
		"Women's Perfumes"  => 'womens-perfumes',
		'Unisex Perfumes'   => 'unisex-perfumes',
		'Arabic Perfumes'   => 'arabic-perfumes',
		'Oud Collection'    => 'oud-collection',
		'Luxury Collection' => 'luxury-collection',
		'Attars'            => 'attars',
		'Gift Sets'         => 'gift-sets',
		'New Arrivals'      => 'new-arrivals',
		'Best Sellers'      => 'best-sellers',
	);
}

/**
 * Perfume attributes: slug => [ label, starter values ].
 */
function qp_starter_attributes() {
	return array(
		'size'             => array( 'Size', array( '6ml', '12ml', '30ml', '50ml', '100ml' ) ),
		'gender'           => array( 'Gender', array( 'Men', 'Women', 'Unisex' ) ),
		'fragrance-family' => array( 'Fragrance Family', array( 'Woody', 'Floral', 'Oriental', 'Oud', 'Musk', 'Fresh', 'Citrus', 'Spicy', 'Aquatic', 'Sweet' ) ),
		'concentration'    => array( 'Concentration', array( 'Attar', 'Parfum', 'Eau de Parfum', 'Eau de Toilette', 'Eau de Cologne', 'Body Mist' ) ),
	);
}

/**
 * Starter pages: slug => [ title, content, template ].
 */
function qp_starter_pages() {
	$p = function ( $paragraphs ) {
		$out = '';
		foreach ( $paragraphs as $text ) {
			if ( 0 === strpos( $text, '## ' ) ) {
				$out .= "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">" . esc_html( substr( $text, 3 ) ) . "</h2>\n<!-- /wp:heading -->\n\n";
			} else {
				$out .= "<!-- wp:paragraph -->\n<p>" . esc_html( $text ) . "</p>\n<!-- /wp:paragraph -->\n\n";
			}
		}
		return $out;
	};

	return array(
		'home'                 => array( 'Home', '', '' ),
		'collections'          => array( 'Collections', '', 'page-templates/collections.php' ),
		'about-us'             => array(
			'About Us',
			$p(
				array(
					'Qureshi Perfumes is a perfume house devoted to fine fragrances, traditional attars and rich oud.',
					'Every perfume in our collection is chosen personally for its quality, character and lasting power. We believe a fragrance is part of who you are, so we take the time to help each customer find the one that suits them.',
					'## Personal service',
					'We take every order ourselves on WhatsApp. Ask us anything about a fragrance before you buy, and we will guide you honestly.',
				)
			),
			'',
		),
		'contact-us'           => array( 'Contact Us', '', 'page-templates/contact.php' ),
		'faq'                  => array(
			'FAQ',
			$p(
				array(
					'## How do I place an order?',
					'Open any perfume and tap "Order via WhatsApp", or add several perfumes to your cart and tap "Order all via WhatsApp". WhatsApp opens with your order already written. Send the message and we will reply to confirm.',
					'## Do I need an account?',
					'No. You do not need to register or log in.',
					'## How do I pay?',
					'There is no online payment on this website. We share the payment options with you on WhatsApp when we confirm your order.',
					'## Is my order confirmed when I tap the button?',
					'Not yet. Your order is confirmed only after you send the WhatsApp message and we reply with availability and delivery details.',
					'## Are your perfumes original?',
					'Please ask us on WhatsApp about any perfume. We are happy to share details and photos before you order.',
					'## Can you help me choose?',
					'Yes. Tell us which scents you like and we will recommend something.',
				)
			),
			'',
		),
		'shipping-information' => array(
			'Shipping Information',
			$p(
				array(
					'We confirm delivery charges and the expected delivery time on WhatsApp before you pay, based on your location.',
					'Once your order is dispatched we share the tracking details with you on WhatsApp where available.',
					'Please make sure the address and phone number you send us are correct and complete.',
				)
			),
			'',
		),
		'return-policy'        => array(
			'Return Policy',
			$p(
				array(
					'Perfumes are personal care products, so opened or used items cannot be returned.',
					'If your order arrives damaged or you receive the wrong item, message us on WhatsApp as soon as possible with photos of the parcel and the product. We will arrange a replacement or refund.',
					'For any other concern, please contact us on WhatsApp and we will do our best to help.',
				)
			),
			'',
		),
		'terms-and-conditions' => array(
			'Terms and Conditions',
			$p(
				array(
					'This website is a product catalogue for Qureshi Perfumes. Orders are placed and confirmed through WhatsApp, not on the website.',
					'## Orders',
					'Sending an order message is a request to buy. An order is accepted only when we confirm it on WhatsApp. Availability can change at any time.',
					'## Prices',
					'Prices are shown in Indian Rupees and may change without notice. The price confirmed to you on WhatsApp is the price you pay.',
					'## Product information',
					'We try to describe and photograph every product accurately. Packaging and colour may differ slightly from the pictures.',
					'## Contact',
					'For any question about these terms, contact us using the details on the Contact page.',
				)
			),
			'',
		),
	);
}

/**
 * Run the setup.
 */
function qp_run_setup() {
	// Store basics.
	update_option( 'woocommerce_currency', 'INR' );
	update_option( 'woocommerce_price_num_decimals', 0 );
	update_option( 'woocommerce_currency_pos', 'left' );
	update_option( 'woocommerce_enable_ajax_add_to_cart', 'yes' );
	update_option( 'woocommerce_cart_redirect_after_add', 'no' );
	update_option( 'woocommerce_enable_reviews', 'no' );
	update_option( 'woocommerce_enable_coupons', 'no' );
	update_option( 'woocommerce_calc_taxes', 'no' );
	update_option( 'woocommerce_manage_stock', 'yes' );
	update_option( 'woocommerce_coming_soon', 'no' );
	if ( ! get_option( 'woocommerce_default_country' ) || 'US:CA' === get_option( 'woocommerce_default_country' ) ) {
		update_option( 'woocommerce_default_country', 'IN' );
	}
	if ( ! get_option( 'permalink_structure' ) ) {
		update_option( 'permalink_structure', '/%postname%/' );
	}

	// Categories.
	foreach ( qp_starter_categories() as $name => $slug ) {
		if ( ! term_exists( $slug, 'product_cat' ) ) {
			wp_insert_term( $name, 'product_cat', array( 'slug' => $slug ) );
		}
	}

	// Attributes and their starter values.
	foreach ( qp_starter_attributes() as $slug => $data ) {
		$taxonomy = 'pa_' . $slug;
		if ( ! wc_attribute_taxonomy_id_by_name( $slug ) ) {
			wc_create_attribute(
				array(
					'name'         => $data[0],
					'slug'         => $slug,
					'type'         => 'select',
					'order_by'     => 'menu_order',
					'has_archives' => false,
				)
			);
		}
		if ( ! taxonomy_exists( $taxonomy ) ) {
			register_taxonomy( $taxonomy, array( 'product' ), array( 'hierarchical' => false ) );
		}
		foreach ( $data[1] as $value ) {
			if ( ! term_exists( $value, $taxonomy ) ) {
				wp_insert_term( $value, $taxonomy );
			}
		}
	}
	delete_transient( 'wc_attribute_taxonomies' );

	// Pages.
	$page_ids = array();
	foreach ( qp_starter_pages() as $slug => $data ) {
		$existing = get_page_by_path( $slug );
		if ( $existing ) {
			$page_ids[ $slug ] = $existing->ID;
			continue;
		}
		$id = wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_title'   => $data[0],
				'post_name'    => $slug,
				'post_content' => $data[1],
			)
		);
		if ( $id && ! is_wp_error( $id ) ) {
			$page_ids[ $slug ] = $id;
			if ( $data[2] ) {
				update_post_meta( $id, '_wp_page_template', $data[2] );
			}
		}
	}

	// Privacy policy: reuse the WordPress draft if there is one.
	$privacy_id = (int) get_option( 'wp_page_for_privacy_policy' );
	if ( $privacy_id && get_post( $privacy_id ) ) {
		if ( 'publish' !== get_post_status( $privacy_id ) ) {
			wp_update_post(
				array(
					'ID'           => $privacy_id,
					'post_status'  => 'publish',
					'post_content' => qp_privacy_content(),
				)
			);
		}
	} else {
		$privacy_id = wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_title'   => 'Privacy Policy',
				'post_name'    => 'privacy-policy',
				'post_content' => qp_privacy_content(),
			)
		);
		update_option( 'wp_page_for_privacy_policy', $privacy_id );
	}
	$page_ids['privacy-policy'] = $privacy_id;

	// Static homepage.
	if ( ! empty( $page_ids['home'] ) ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $page_ids['home'] );
	}

	// Classic cart (the WhatsApp order button lives in it).
	$cart_id = wc_get_page_id( 'cart' );
	if ( $cart_id > 0 ) {
		wp_update_post(
			array(
				'ID'           => $cart_id,
				'post_content' => "<!-- wp:shortcode -->\n[woocommerce_cart]\n<!-- /wp:shortcode -->",
			)
		);
	}

	// Menus.
	$locations = get_theme_mod( 'nav_menu_locations', array() );
	$cat_item  = function ( $menu_id, $slug ) {
		$term = get_term_by( 'slug', $slug, 'product_cat' );
		if ( $term ) {
			wp_update_nav_menu_item(
				$menu_id,
				0,
				array(
					'menu-item-title'     => $term->name,
					'menu-item-object'    => 'product_cat',
					'menu-item-object-id' => $term->term_id,
					'menu-item-type'      => 'taxonomy',
					'menu-item-status'    => 'publish',
				)
			);
		}
	};
	$page_item = function ( $menu_id, $page_id, $title = '' ) {
		if ( $page_id > 0 ) {
			wp_update_nav_menu_item(
				$menu_id,
				0,
				array(
					'menu-item-title'     => $title ? $title : get_the_title( $page_id ),
					'menu-item-object'    => 'page',
					'menu-item-object-id' => $page_id,
					'menu-item-type'      => 'post_type',
					'menu-item-status'    => 'publish',
				)
			);
		}
	};
	$get = function ( $slug ) use ( $page_ids ) {
		return isset( $page_ids[ $slug ] ) ? (int) $page_ids[ $slug ] : 0;
	};

	$menus = array(
		'primary'     => array(
			'Main menu',
			function ( $id ) use ( $cat_item, $page_item, $get ) {
				$page_item( $id, wc_get_page_id( 'shop' ), 'Shop' );
				foreach ( array( 'mens-perfumes', 'womens-perfumes', 'unisex-perfumes', 'oud-collection', 'attars', 'gift-sets' ) as $slug ) {
					$cat_item( $id, $slug );
				}
				$page_item( $id, $get( 'about-us' ), 'About' );
				$page_item( $id, $get( 'contact-us' ), 'Contact' );
			},
		),
		'footer_shop' => array(
			'Footer Shop',
			function ( $id ) use ( $cat_item, $page_item, $get ) {
				$page_item( $id, wc_get_page_id( 'shop' ), 'All perfumes' );
				$page_item( $id, $get( 'collections' ) );
				foreach ( array( 'new-arrivals', 'best-sellers', 'arabic-perfumes', 'luxury-collection' ) as $slug ) {
					$cat_item( $id, $slug );
				}
			},
		),
		'footer_help' => array(
			'Footer Help',
			function ( $id ) use ( $page_item, $get ) {
				foreach ( array( 'contact-us', 'faq', 'shipping-information', 'return-policy', 'privacy-policy', 'terms-and-conditions' ) as $slug ) {
					$page_item( $id, $get( $slug ) );
				}
			},
		),
	);

	foreach ( $menus as $location => $menu ) {
		if ( ! empty( $locations[ $location ] ) || wp_get_nav_menu_object( $menu[0] ) ) {
			continue;
		}
		$menu_id = wp_create_nav_menu( $menu[0] );
		if ( is_wp_error( $menu_id ) ) {
			continue;
		}
		$menu[1]( $menu_id );
		$locations[ $location ] = $menu_id;
	}
	set_theme_mod( 'nav_menu_locations', $locations );

	flush_rewrite_rules();
}

/**
 * Starter privacy policy text.
 */
function qp_privacy_content() {
	$blocks = array(
		'This website is a product catalogue. You can browse without giving us any personal information.',
		'## What we collect',
		'When you order or contact us on WhatsApp, we receive your WhatsApp number and whatever you choose to send us, such as your name and delivery address. If you join our newsletter, we store your email address.',
		'## How we use it',
		'We use this information only to answer your questions, confirm and deliver your orders, and, if you subscribed, to send occasional updates. We do not sell your information.',
		'## Cookies',
		'The website uses essential cookies to remember the perfumes in your cart. No payment details are collected on this website.',
		'## Your choices',
		'You can ask us to delete your details or to stop sending updates at any time by messaging us on WhatsApp or using the details on the Contact page.',
	);
	$out = '';
	foreach ( $blocks as $text ) {
		if ( 0 === strpos( $text, '## ' ) ) {
			$out .= "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">" . esc_html( substr( $text, 3 ) ) . "</h2>\n<!-- /wp:heading -->\n\n";
		} else {
			$out .= "<!-- wp:paragraph -->\n<p>" . esc_html( $text ) . "</p>\n<!-- /wp:paragraph -->\n\n";
		}
	}
	return $out;
}
