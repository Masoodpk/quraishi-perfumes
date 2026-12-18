<?php
/**
 * All owner-editable shop settings, under Appearance > Customize > Qureshi Perfumes.
 * The Customizer works on a phone browser, so nothing here needs a computer.
 *
 * @package Qureshi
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
 * Settings map: section => [ title, fields => [ key => [ label, type, description ] ] ].
 * Types: text, textarea, url, email, phone, image, category.
 */
function qp_customizer_map() {
	$map = array(
		'qp_contact'  => array(
			__( 'WhatsApp & Contact', 'qureshi' ),
			array(
				'wa_number'     => array( __( 'WhatsApp number', 'qureshi' ), 'phone', __( 'With country code, for example 919876543210. Orders open in a chat with this number.', 'qureshi' ) ),
				'wa_greeting'   => array( __( 'Order message greeting', 'qureshi' ), 'text', __( 'First line of every order message.', 'qureshi' ) ),
				'wa_general'    => array( __( 'Default WhatsApp message', 'qureshi' ), 'textarea', __( 'Used by the floating WhatsApp button and contact links.', 'qureshi' ) ),
				'email'         => array( __( 'Contact email', 'qureshi' ), 'email', '' ),
				'phone'         => array( __( 'Phone number (shown on site)', 'qureshi' ), 'text', '' ),
				'address'       => array( __( 'Shop address', 'qureshi' ), 'textarea', '' ),
				'hours'         => array( __( 'Business hours', 'qureshi' ), 'textarea', __( 'For example: Mon to Sat, 10am to 9pm', 'qureshi' ) ),
				'shipping_note' => array( __( 'Shipping information (short)', 'qureshi' ), 'textarea', __( 'Shown on product pages, for example: Delivery across India in 3 to 6 days.', 'qureshi' ) ),
			),
		),
		'qp_social'   => array(
			__( 'Social Media Links', 'qureshi' ),
			array(
				'instagram' => array( __( 'Instagram link', 'qureshi' ), 'url', '' ),
				'facebook'  => array( __( 'Facebook link', 'qureshi' ), 'url', '' ),
				'youtube'   => array( __( 'YouTube link', 'qureshi' ), 'url', '' ),
			),
		),
		'qp_announce' => array(
			__( 'Announcement Bar', 'qureshi' ),
			array(
				'announce_text' => array( __( 'Announcement text', 'qureshi' ), 'text', __( 'Leave empty to hide the bar.', 'qureshi' ) ),
				'announce_url'  => array( __( 'Announcement link (optional)', 'qureshi' ), 'url', '' ),
			),
		),
		'qp_hero'     => array(
			__( 'Homepage: Main Banner', 'qureshi' ),
			array(
				'hero_image'   => array( __( 'Banner image', 'qureshi' ), 'image', __( 'A tall or square perfume photo works best.', 'qureshi' ) ),
				'hero_eyebrow' => array( __( 'Small label', 'qureshi' ), 'text', '' ),
				'hero_heading' => array( __( 'Heading', 'qureshi' ), 'text', '' ),
				'hero_text'    => array( __( 'Description', 'qureshi' ), 'textarea', '' ),
				'hero_btn'     => array( __( 'Button text', 'qureshi' ), 'text', '' ),
				'hero_url'     => array( __( 'Button link', 'qureshi' ), 'url', __( 'Leave empty to link to the shop.', 'qureshi' ) ),
			),
		),
		'qp_collect'  => array(
			__( 'Homepage: Featured Collections', 'qureshi' ),
			array(
				'collections_head' => array( __( 'Heading', 'qureshi' ), 'text', __( 'Each tile uses the category image set in Products > Categories.', 'qureshi' ) ),
				'collection_1'     => array( __( 'Collection 1', 'qureshi' ), 'category', '' ),
				'collection_2'     => array( __( 'Collection 2', 'qureshi' ), 'category', '' ),
				'collection_3'     => array( __( 'Collection 3', 'qureshi' ), 'category', '' ),
				'collection_4'     => array( __( 'Collection 4', 'qureshi' ), 'category', '' ),
			),
		),
	);

	foreach ( array( 1, 2 ) as $n ) {
		$map[ 'qp_promo' . $n ] = array(
			/* translators: %d: banner number */
			sprintf( __( 'Homepage: Promo Banner %d', 'qureshi' ), $n ),
			array(
				"promo{$n}_image"   => array( __( 'Image', 'qureshi' ), 'image', '' ),
				"promo{$n}_eyebrow" => array( __( 'Small label', 'qureshi' ), 'text', '' ),
				"promo{$n}_heading" => array( __( 'Heading', 'qureshi' ), 'text', __( 'Leave empty to hide this banner.', 'qureshi' ) ),
				"promo{$n}_text"    => array( __( 'Text', 'qureshi' ), 'textarea', '' ),
				"promo{$n}_btn"     => array( __( 'Button text', 'qureshi' ), 'text', '' ),
				"promo{$n}_url"     => array( __( 'Button link', 'qureshi' ), 'url', '' ),
			),
		);
	}

	$map['qp_about'] = array(
		__( 'Homepage: About Section', 'qureshi' ),
		array(
			'about_image'   => array( __( 'Image', 'qureshi' ), 'image', '' ),
			'about_eyebrow' => array( __( 'Small label', 'qureshi' ), 'text', '' ),
			'about_heading' => array( __( 'Heading', 'qureshi' ), 'text', '' ),
			'about_text'    => array( __( 'Text', 'qureshi' ), 'textarea', '' ),
			'about_btn'     => array( __( 'Button text', 'qureshi' ), 'text', '' ),
		),
	);

	$why = array( 'why_heading' => array( __( 'Heading', 'qureshi' ), 'text', '' ) );
	foreach ( array( 1, 2, 3, 4 ) as $n ) {
		/* translators: %d: item number */
		$why[ "why{$n}_title" ] = array( sprintf( __( 'Point %d title', 'qureshi' ), $n ), 'text', '' );
		/* translators: %d: item number */
		$why[ "why{$n}_text" ] = array( sprintf( __( 'Point %d text', 'qureshi' ), $n ), 'textarea', '' );
	}
	$map['qp_why'] = array( __( 'Homepage: Why Choose Us', 'qureshi' ), $why );

	$testi = array( 'testi_heading' => array( __( 'Heading', 'qureshi' ), 'text', __( 'Add real customer reviews below. The section stays hidden until at least one is added.', 'qureshi' ) ) );
	foreach ( array( 1, 2, 3 ) as $n ) {
		/* translators: %d: review number */
		$testi[ "testi{$n}_quote" ] = array( sprintf( __( 'Review %d', 'qureshi' ), $n ), 'textarea', '' );
		/* translators: %d: review number */
		$testi[ "testi{$n}_name" ] = array( sprintf( __( 'Review %d: customer name', 'qureshi' ), $n ), 'text', '' );
	}
	$map['qp_testi'] = array( __( 'Homepage: Customer Reviews', 'qureshi' ), $testi );

	$insta = array( 'insta_heading' => array( __( 'Heading', 'qureshi' ), 'text', __( 'Upload up to 6 photos from your Instagram. They link to the Instagram address saved under Social Media Links.', 'qureshi' ) ) );
	foreach ( range( 1, 6 ) as $n ) {
		/* translators: %d: photo number */
		$insta[ "insta_{$n}" ] = array( sprintf( __( 'Photo %d', 'qureshi' ), $n ), 'image', '' );
	}
	$map['qp_insta'] = array( __( 'Homepage: Instagram Showcase', 'qureshi' ), $insta );

	$map['qp_misc'] = array(
		__( 'Homepage: WhatsApp Section, Newsletter & Footer', 'qureshi' ),
		array(
			'cta_heading'  => array( __( 'WhatsApp section heading', 'qureshi' ), 'text', '' ),
			'cta_text'     => array( __( 'WhatsApp section text', 'qureshi' ), 'textarea', '' ),
			'news_heading' => array( __( 'Newsletter heading', 'qureshi' ), 'text', __( 'Leave empty to hide the newsletter form.', 'qureshi' ) ),
			'news_text'    => array( __( 'Newsletter text', 'qureshi' ), 'textarea', '' ),
			'footer_about' => array( __( 'Footer description', 'qureshi' ), 'textarea', '' ),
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
				'title'       => __( 'Qureshi Perfumes', 'qureshi' ),
				'description' => __( 'WhatsApp number, contact details and all homepage content.', 'qureshi' ),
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
			'category' => 'qp_sanitize_cat_slug',
		);

		$cat_choices = array( '' => __( '— None —', 'qureshi' ) );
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
