<?php
/**
 * All owner-editable shop settings, under Appearance > Customize > Quraishi Perfumes.
 * The Customizer works on a phone browser, so nothing here needs a computer.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Keep digits only: 91 98765 43210 and +91-98765-43210 both become 919876543210.
 *
 * @param string $value Raw input.
 */
function qp_sanitize_phone_digits( $value ) {
	return preg_replace( '/\D+/', '', (string) $value );
}

/**
 * Category slug must be an existing product category (or empty).
 *
 * @param string $value Slug.
 */
function qp_sanitize_cat_slug( $value ) {
	$value = sanitize_title( $value );
	if ( '' === $value || ! taxonomy_exists( 'product_cat' ) ) {
		return $value;
	}
	return term_exists( $value, 'product_cat' ) ? $value : '';
}

/**
 * Ordering mode must be one of the known values.
 *
 * @param string $value Raw value.
 */
function qp_sanitize_order_mode( $value ) {
	return in_array( $value, array( 'whatsapp', 'both' ), true ) ? $value : 'whatsapp';
}

/**
 * Checkbox value as a real boolean.
 *
 * @param mixed $value Raw value.
 */
function qp_sanitize_checkbox( $value ) {
	return ! empty( $value ) && 'false' !== $value;
}

/**
 * Settings map: section => [ title, fields => [ key => [ label, type, description ] ] ].
 * Types: text, textarea, url, email, phone, image, category, order_mode, checkbox.
 */
function qp_customizer_map() {
	$map = array(
		'qp_ordering' => array(
			__( 'Ordering', 'quraishi' ),
			array(
				'order_mode'   => array( __( 'How customers order', 'quraishi' ), 'order_mode', __( 'Keep "WhatsApp only" until an online payment plugin (for example Razorpay) is installed, set up and tested. Online checkout only appears when at least one payment method is enabled in WooCommerce > Settings > Payments.', 'quraishi' ) ),
				'trust_points' => array( __( 'Short facts beside the order button', 'quraishi' ), 'textarea', __( 'One per line, true facts only. For example: Delivery across India in 3 to 6 days / Cash on delivery available / We usually reply within an hour. Leave empty to hide.', 'quraishi' ) ),
				'card_wa'      => array( __( 'Show a WhatsApp button on every product card', 'quraishi' ), 'checkbox', __( 'Off keeps product lists clean on phones: customers tap a perfume to open it, then order from its page.', 'quraishi' ) ),
			),
		),
		'qp_contact'  => array(
			__( 'WhatsApp & Contact', 'quraishi' ),
			array(
				'wa_number'     => array( __( 'WhatsApp number', 'quraishi' ), 'phone', __( 'With country code, for example 919876543210. Orders open in a chat with this number.', 'quraishi' ) ),
				'wa_greeting'   => array( __( 'Order message greeting', 'quraishi' ), 'text', __( 'First line of every order message.', 'quraishi' ) ),
				'wa_general'    => array( __( 'Default WhatsApp message', 'quraishi' ), 'textarea', __( 'Used by the floating WhatsApp button and contact links.', 'quraishi' ) ),
				'email'         => array( __( 'Contact email', 'quraishi' ), 'email', '' ),
				'phone'         => array( __( 'Phone number (shown on site)', 'quraishi' ), 'text', '' ),
				'address'       => array( __( 'Shop address', 'quraishi' ), 'textarea', '' ),
				'hours'         => array( __( 'Business hours', 'quraishi' ), 'textarea', __( 'For example: Mon to Sat, 10am to 9pm', 'quraishi' ) ),
				'shipping_note' => array( __( 'Shipping information (short)', 'quraishi' ), 'textarea', __( 'Shown on product pages, for example: Delivery across India in 3 to 6 days.', 'quraishi' ) ),
			),
		),
		'qp_social'   => array(
			__( 'Social Media Links', 'quraishi' ),
			array(
				'instagram' => array( __( 'Instagram link', 'quraishi' ), 'url', '' ),
				'facebook'  => array( __( 'Facebook link', 'quraishi' ), 'url', '' ),
				'youtube'   => array( __( 'YouTube link', 'quraishi' ), 'url', '' ),
			),
		),
		'qp_announce' => array(
			__( 'Announcement Bar', 'quraishi' ),
			array(
				'announce_text' => array( __( 'Announcement text', 'quraishi' ), 'text', __( 'Leave empty to hide the bar.', 'quraishi' ) ),
				'announce_url'  => array( __( 'Announcement link (optional)', 'quraishi' ), 'url', '' ),
			),
		),
		'qp_hero'     => array(
			__( 'Homepage: Main Banner', 'quraishi' ),
			array(
				'hero_image'   => array( __( 'Banner image', 'quraishi' ), 'image', __( 'A tall or square perfume photo works best.', 'quraishi' ) ),
				'hero_eyebrow' => array( __( 'Small label', 'quraishi' ), 'text', '' ),
				'hero_heading' => array( __( 'Heading', 'quraishi' ), 'text', '' ),
				'hero_text'    => array( __( 'Description', 'quraishi' ), 'textarea', '' ),
				'hero_btn'     => array( __( 'Button text', 'quraishi' ), 'text', '' ),
				'hero_url'     => array( __( 'Button link', 'quraishi' ), 'url', __( 'Leave empty to link to the shop.', 'quraishi' ) ),
			),
		),
		'qp_collect'  => array(
			__( 'Homepage: Featured Collections', 'quraishi' ),
			array(
				'collections_head' => array( __( 'Heading', 'quraishi' ), 'text', __( 'Each tile uses the category image set in Products > Categories.', 'quraishi' ) ),
				'collection_1'     => array( __( 'Collection 1', 'quraishi' ), 'category', '' ),
				'collection_2'     => array( __( 'Collection 2', 'quraishi' ), 'category', '' ),
				'collection_3'     => array( __( 'Collection 3', 'quraishi' ), 'category', '' ),
				'collection_4'     => array( __( 'Collection 4', 'quraishi' ), 'category', '' ),
			),
		),
	);

	foreach ( array( 1, 2 ) as $n ) {
		$map[ 'qp_promo' . $n ] = array(
			/* translators: %d: banner number */
			sprintf( __( 'Homepage: Promo Banner %d', 'quraishi' ), $n ),
			array(
				"promo{$n}_image"   => array( __( 'Image', 'quraishi' ), 'image', '' ),
				"promo{$n}_eyebrow" => array( __( 'Small label', 'quraishi' ), 'text', '' ),
				"promo{$n}_heading" => array( __( 'Heading', 'quraishi' ), 'text', __( 'Leave empty to hide this banner.', 'quraishi' ) ),
				"promo{$n}_text"    => array( __( 'Text', 'quraishi' ), 'textarea', '' ),
				"promo{$n}_btn"     => array( __( 'Button text', 'quraishi' ), 'text', '' ),
				"promo{$n}_url"     => array( __( 'Button link', 'quraishi' ), 'url', '' ),
			),
		);
	}

	$map['qp_about'] = array(
		__( 'Homepage: About Section', 'quraishi' ),
		array(
			'about_image'   => array( __( 'Image', 'quraishi' ), 'image', '' ),
			'about_eyebrow' => array( __( 'Small label', 'quraishi' ), 'text', '' ),
			'about_heading' => array( __( 'Heading', 'quraishi' ), 'text', '' ),
			'about_text'    => array( __( 'Text', 'quraishi' ), 'textarea', '' ),
			'about_btn'     => array( __( 'Button text', 'quraishi' ), 'text', '' ),
		),
	);

	$why = array( 'why_heading' => array( __( 'Heading', 'quraishi' ), 'text', '' ) );
	foreach ( array( 1, 2, 3, 4 ) as $n ) {
		/* translators: %d: item number */
		$why[ "why{$n}_title" ] = array( sprintf( __( 'Point %d title', 'quraishi' ), $n ), 'text', '' );
		/* translators: %d: item number */
		$why[ "why{$n}_text" ] = array( sprintf( __( 'Point %d text', 'quraishi' ), $n ), 'textarea', '' );
	}
	$map['qp_why'] = array( __( 'Homepage: Why Choose Us', 'quraishi' ), $why );

	$testi = array( 'testi_heading' => array( __( 'Heading', 'quraishi' ), 'text', __( 'Add real customer reviews below. The section stays hidden until at least one is added.', 'quraishi' ) ) );
	foreach ( array( 1, 2, 3 ) as $n ) {
		/* translators: %d: review number */
		$testi[ "testi{$n}_quote" ] = array( sprintf( __( 'Review %d', 'quraishi' ), $n ), 'textarea', '' );
		/* translators: %d: review number */
		$testi[ "testi{$n}_name" ] = array( sprintf( __( 'Review %d: customer name', 'quraishi' ), $n ), 'text', '' );
	}
	$map['qp_testi'] = array( __( 'Homepage: Customer Reviews', 'quraishi' ), $testi );

	$insta = array( 'insta_heading' => array( __( 'Heading', 'quraishi' ), 'text', __( 'Upload up to 6 photos from your Instagram. They link to the Instagram address saved under Social Media Links.', 'quraishi' ) ) );
	foreach ( range( 1, 6 ) as $n ) {
		/* translators: %d: photo number */
		$insta[ "insta_{$n}" ] = array( sprintf( __( 'Photo %d', 'quraishi' ), $n ), 'image', '' );
	}
	$map['qp_insta'] = array( __( 'Homepage: Instagram Showcase', 'quraishi' ), $insta );

	$map['qp_misc'] = array(
		__( 'Homepage: WhatsApp Section, Newsletter & Footer', 'quraishi' ),
		array(
			'cta_heading'  => array( __( 'WhatsApp section heading', 'quraishi' ), 'text', '' ),
			'cta_text'     => array( __( 'WhatsApp section text', 'quraishi' ), 'textarea', '' ),
			'news_heading' => array( __( 'Newsletter heading', 'quraishi' ), 'text', __( 'Leave empty to hide the newsletter form.', 'quraishi' ) ),
			'news_text'    => array( __( 'Newsletter text', 'quraishi' ), 'textarea', '' ),
			'footer_about' => array( __( 'Footer description', 'quraishi' ), 'textarea', '' ),
		),
	);

	return $map;
}

add_action(
	'customize_register',
	function ( $wp_customize ) {
		$wp_customize->add_panel(
			'qp_panel',
			array(
				'title'       => __( 'Quraishi Perfumes', 'quraishi' ),
				'description' => __( 'WhatsApp number, contact details and all homepage content.', 'quraishi' ),
				'priority'    => 1,
			)
		);

		$sanitizers = array(
			'text'     => 'sanitize_text_field',
			'textarea' => 'sanitize_textarea_field',
			'url'      => 'esc_url_raw',
			'email'    => 'sanitize_email',
			'phone'    => 'qp_sanitize_phone_digits',
			'image'    => 'absint',
			'category'   => 'qp_sanitize_cat_slug',
			'order_mode' => 'qp_sanitize_order_mode',
			'checkbox'   => 'qp_sanitize_checkbox',
		);

		$cat_choices = array( '' => __( '— None —', 'quraishi' ) );
		if ( taxonomy_exists( 'product_cat' ) ) {
			$terms = get_terms(
				array(
					'taxonomy'   => 'product_cat',
					'hide_empty' => false,
				)
			);
			if ( ! is_wp_error( $terms ) ) {
				foreach ( $terms as $term ) {
					$cat_choices[ $term->slug ] = $term->name;
				}
			}
		}

		$defaults = qp_defaults();
		$priority = 10;

		foreach ( qp_customizer_map() as $section_id => $section ) {
			$wp_customize->add_section(
				$section_id,
				array(
					'title'    => $section[0],
					'panel'    => 'qp_panel',
					'priority' => $priority,
				)
			);
			$priority += 10;

			foreach ( $section[1] as $key => $field ) {
				list( $label, $type, $description ) = $field;
				$id = 'qp_' . $key;

				$wp_customize->add_setting(
					$id,
					array(
						'default'           => isset( $defaults[ $key ] ) ? $defaults[ $key ] : '',
						'sanitize_callback' => $sanitizers[ $type ],
						'capability'        => 'edit_theme_options',
					)
				);

				$args = array(
					'label'       => $label,
					'description' => $description,
					'section'     => $section_id,
				);

				if ( 'image' === $type ) {
					$args['mime_type'] = 'image';
					$wp_customize->add_control( new WP_Customize_Media_Control( $wp_customize, $id, $args ) );
					continue;
				}

				if ( 'category' === $type ) {
					$args['type']    = 'select';
					$args['choices'] = $cat_choices;
				} elseif ( 'order_mode' === $type ) {
					$args['type']    = 'radio';
					$args['choices'] = array(
						'whatsapp' => __( 'WhatsApp only (no online payment)', 'quraishi' ),
						'both'     => __( 'WhatsApp and online payment at checkout', 'quraishi' ),
					);
				} elseif ( 'phone' === $type ) {
					$args['type']        = 'tel';
					$args['input_attrs'] = array(
						'inputmode'   => 'numeric',
						'placeholder' => '919876543210',
					);
				} else {
					$args['type'] = $type;
				}
				$wp_customize->add_control( $id, $args );
			}
		}
	}
);
