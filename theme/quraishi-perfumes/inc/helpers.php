<?php
/**
 * Shared helpers: settings access, WhatsApp URLs, price text, icons.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Starter values for every editable setting. The owner overrides all of
 * these in Appearance > Customize > Quraishi Perfumes.
 */
function qp_defaults() {
	return array(
		// WhatsApp and contact.
		'wa_number'        => '',
		'wa_greeting'      => 'Hello Quraishi Perfumes!',
		'wa_general'       => 'Hello Quraishi Perfumes! I would like to know more about your perfumes.',
		'email'            => '',
		'phone'            => '',
		'address'          => '',
		'hours'            => '',
		'shipping_note'    => '',
		// Ordering.
		'order_mode'       => 'whatsapp',
		'trust_points'     => '',
		'card_wa'          => false,
		// Social.
		'instagram'        => '',
		'facebook'         => '',
		'youtube'          => '',
		// Announcement.
		'announce_text'    => 'Order directly on WhatsApp — browse, choose and message us',
		'announce_url'     => '',
		// Hero.
		'hero_eyebrow'     => 'Luxury fragrances',
		'hero_heading'     => 'The art of a lasting impression',
		'hero_text'        => 'Fine perfumes and attars, chosen with care. Find your signature scent and order in a message.',
		'hero_btn'         => 'Explore the collection',
		'hero_url'         => '',
		'hero_image'       => 0,
		// Collections.
		'collections_head' => 'Shop by collection',
		'collection_1'     => 'mens-perfumes',
		'collection_2'     => 'womens-perfumes',
		'collection_3'     => 'unisex-perfumes',
		'collection_4'     => 'attars',
		// Promo banners.
		'promo1_eyebrow'   => 'Attars',
		'promo1_heading'   => 'The art of the attar',
		'promo1_text'      => 'Traditional perfume oils, worn close to the skin.',
		'promo1_btn'       => 'Discover attars',
		'promo1_url'       => '',
		'promo1_image'     => 0,
		// Banner 2 is hidden until the owner gives it a heading (e.g. gift sets later).
		'promo2_eyebrow'   => '',
		'promo2_heading'   => '',
		'promo2_text'      => '',
		'promo2_btn'       => '',
		'promo2_url'       => '',
		'promo2_image'     => 0,
		// About.
		'about_eyebrow'    => 'Our story',
		'about_heading'    => 'About Quraishi Perfumes',
		'about_text'       => 'Quraishi Perfumes brings together fine fragrances and traditional attars for people who value quality. Every perfume is selected personally, and every order is handled personally on WhatsApp.',
		'about_btn'        => 'Read our story',
		'about_image'      => 0,
		// Why choose us.
		'why_heading'      => 'Why choose us',
		'why1_title'       => 'Carefully selected',
		'why1_text'        => 'Every fragrance is chosen for quality and character.',
		'why2_title'       => 'Long lasting',
		'why2_text'        => 'Perfumes and attars that stay with you.',
		'why3_title'       => 'Personal service',
		'why3_text'        => 'Talk to us directly on WhatsApp before you order.',
		'why4_title'       => 'Simple ordering',
		'why4_text'        => 'No account and no online payment. Just message us.',
		// Testimonials (hidden until the owner adds real ones).
		'testi_heading'    => 'What our customers say',
		'testi1_quote'     => '',
		'testi1_name'      => '',
		'testi2_quote'     => '',
		'testi2_name'      => '',
		'testi3_quote'     => '',
		'testi3_name'      => '',
		// Instagram.
		'insta_heading'    => 'Follow us on Instagram',
		'insta_1'          => 0,
		'insta_2'          => 0,
		'insta_3'          => 0,
		'insta_4'          => 0,
		'insta_5'          => 0,
		'insta_6'          => 0,
		// WhatsApp section and newsletter.
		'cta_heading'      => 'Need help choosing a fragrance?',
		'cta_text'         => 'Tell us what you like and we will suggest the right perfume for you.',
		'news_heading'     => 'Be the first to know',
		'news_text'        => 'New arrivals and offers, sent occasionally.',
		'footer_about'     => 'Premium perfumes and attars. Order directly on WhatsApp.',
	);
}

/**
 * Read one setting.
 *
 * @param string $key Setting key without the qp_ prefix.
 * @return mixed
 */
function qp_mod( $key ) {
	$defaults = qp_defaults();
	return get_theme_mod( 'qp_' . $key, isset( $defaults[ $key ] ) ? $defaults[ $key ] : '' );
}

/**
 * Owner's short facts for beside the order button, one per line (max 4).
 *
 * @return string[]
 */
function qp_trust_points() {
	$lines = preg_split( '/\r\n|\r|\n/', (string) qp_mod( 'trust_points' ) );
	return array_slice( array_values( array_filter( array_map( 'trim', $lines ) ) ), 0, 4 );
}

/**
 * WhatsApp number as digits only (country code included), as wa.me needs it.
 */
function qp_wa_number() {
	return preg_replace( '/\D+/', '', (string) qp_mod( 'wa_number' ) );
}

/**
 * Build a wa.me link with an optional pre-filled, URL-encoded message.
 *
 * Print the result with esc_attr(), not esc_url(): esc_url() deletes the
 * encoded line breaks (%0A) and the message would arrive as one line. The
 * URL is safe for an attribute because it is a fixed https://wa.me/ prefix,
 * digits only, and rawurlencode() output.
 *
 * @param string $message Plain text message.
 */
function qp_wa_url( $message = '' ) {
	$number = qp_wa_number();
	$url    = 'https://wa.me/' . $number;
	if ( '' !== $message ) {
		$url .= '?text=' . rawurlencode( $message );
	}
	return $url;
}

/**
 * Price as plain text (for example ₹2,499) for use inside messages.
 *
 * @param float|string $amount Amount.
 */
function qp_plain_price( $amount ) {
	if ( ! function_exists( 'wc_price' ) ) {
		return (string) $amount;
	}
	$text = html_entity_decode( wp_strip_all_tags( wc_price( $amount ) ), ENT_QUOTES, 'UTF-8' );
	return trim( str_replace( "\xC2\xA0", ' ', $text ) );
}

/**
 * Attachment image from a Customizer media setting, or empty string.
 *
 * @param string $key   Setting key.
 * @param string $size  Image size.
 * @param array  $attrs Extra attributes.
 */
function qp_mod_image( $key, $size = 'large', $attrs = array() ) {
	$id = absint( qp_mod( $key ) );
	if ( ! $id ) {
		return '';
	}
	return wp_get_attachment_image( $id, $size, false, $attrs );
}

/**
 * Link to a product category by slug, falling back to the shop page.
 *
 * @param string $slug Category slug.
 */
function qp_cat_url( $slug ) {
	if ( $slug && taxonomy_exists( 'product_cat' ) ) {
		$link = get_term_link( $slug, 'product_cat' );
		if ( ! is_wp_error( $link ) ) {
			return $link;
		}
	}
	return qp_shop_url();
}

/**
 * Shop page URL.
 */
function qp_shop_url() {
	return function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
}

/**
 * URL of a brand image shipped with the theme (assets/img/brand/).
 *
 * @param string $file File name, e.g. logo.png.
 */
function qp_brand_img( $file ) {
	return QP_URI . '/assets/img/brand/' . $file;
}

/**
 * Logo image source: the logo uploaded in Site Identity if there is one,
 * otherwise the gold Quraishi logo that ships with the theme.
 *
 * @return array{0:string,1:int,2:int} URL, width, height.
 */
function qp_logo_src() {
	$id  = absint( get_theme_mod( 'custom_logo' ) );
	$src = $id ? wp_get_attachment_image_src( $id, 'full' ) : false;
	if ( $src ) {
		return array( $src[0], (int) $src[1], (int) $src[2] );
	}
	return array( qp_brand_img( 'logo.png' ), 900, 295 );
}

/**
 * Logo image, linked to the homepage.
 *
 * @param string $class Extra class for the link.
 * @param bool   $link  Wrap in a homepage link.
 */
function qp_logo( $class = '', $link = true ) {
	list( $url, $w, $h ) = qp_logo_src();
	$img                 = sprintf(
		'<img class="qp-logo__img" src="%1$s" alt="%2$s" width="%3$d" height="%4$d" decoding="async">',
		esc_url( $url ),
		esc_attr( get_bloginfo( 'name' ) ),
		$w,
		$h
	);
	if ( ! $link ) {
		return $img;
	}
	return sprintf(
		'<a href="%1$s" rel="home" class="qp-logo__link %2$s">%3$s</a>',
		esc_url( home_url( '/' ) ),
		esc_attr( $class ),
		$img
	);
}

/**
 * Inline SVG icons. Decorative: always aria-hidden.
 *
 * @param string $name Icon name.
 * @param int    $size Pixel size.
 */
function qp_icon( $name, $size = 20 ) {
	$paths = array(
		'whatsapp'  => '<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.200 8.200 0 0 1-4.200-1.150l-.3-.18-3 .78.800-2.900-.2-.300A8.200 8.200 0 1 1 12 20.200Zm4.500-6.150c-.250-.120-1.460-.720-1.690-.800-.230-.080-.390-.120-.560.130-.160.240-.640.800-.780.960-.140.170-.290.190-.530.060-.250-.120-1.040-.380-1.980-1.220a7.400 7.400 0 0 1-1.370-1.700c-.140-.250-.020-.380.110-.500.110-.110.250-.290.370-.430.120-.150.160-.250.250-.410.080-.170.040-.310-.020-.430-.060-.130-.560-1.340-.760-1.840-.200-.480-.410-.420-.560-.420h-.480c-.160 0-.430.060-.660.310-.230.250-.870.850-.870 2.070s.890 2.400 1.010 2.570c.130.160 1.750 2.670 4.240 3.750.590.250 1.050.410 1.410.520.590.190 1.130.160 1.560.100.480-.070 1.460-.600 1.670-1.170.210-.580.210-1.070.140-1.170-.060-.110-.220-.170-.470-.290Z"/>',
		'bag'       => '<path d="M5 8h14l-1 12.500H6L5 8Z"/><path d="M9 8V6.500a3 3 0 0 1 6 0V8"/>',
		'search'    => '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
		'menu'      => '<path d="M3.500 7h17M3.500 12h17M3.500 17h17"/>',
		'close'     => '<path d="m5.500 5.500 13 13M18.500 5.500l-13 13"/>',
		'arrow'     => '<path d="M4 12h15.500M14 6.500l5.500 5.500-5.500 5.500"/>',
		'filter'    => '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
		'plus'      => '<path d="M12 5v14M5 12h14"/>',
		'minus'     => '<path d="M5 12h14"/>',
		'instagram' => '<rect x="3.500" y="3.500" width="17" height="17" rx="4.500"/><circle cx="12" cy="12" r="4"/><circle cx="17.200" cy="6.800" r=".600" fill="currentColor"/>',
		'facebook'  => '<path d="M14 21v-7.500h2.600l.4-3H14V8.600c0-.900.300-1.600 1.600-1.600H17V4.300c-.300 0-1.200-.100-2.200-.100-2.200 0-3.800 1.400-3.800 3.900v2.400H8.500v3H11V21"/>',
		'youtube'   => '<rect x="2.500" y="5.500" width="19" height="13" rx="3.500"/><path d="m10 9.300 5 2.700-5 2.700V9.300Z"/>',
		'mail'      => '<rect x="3" y="5.500" width="18" height="13" rx="1.500"/><path d="m3.500 6.500 8.500 6.500 8.500-6.500"/>',
		'phone'     => '<path d="M6.500 3.500h3l1.500 4-2 1.500a11.500 11.500 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z"/>',
		'pin'       => '<path d="M12 21s-6.500-5.700-6.500-11a6.500 6.500 0 0 1 13 0c0 5.300-6.500 11-6.500 11Z"/><circle cx="12" cy="10" r="2.300"/>',
		'clock'     => '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
		'gem'       => '<path d="M7 4h10l4 5.500L12 20.500 3 9.500 7 4Z"/><path d="M3 9.500h18M9.500 9.500 12 20M14.500 9.500 12 20M7 4l2.500 5.500M17 4l-2.500 5.500"/>',
		'drop'      => '<path d="M12 3.500s6 6.300 6 10.800a6 6 0 0 1-12 0C6 9.800 12 3.500 12 3.500Z"/>',
		'chat'      => '<path d="M4 5.500h16v11H9.500L5 20.500v-4H4v-11Z"/>',
		'check'     => '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
		'share'     => '<circle cx="17.500" cy="5.500" r="2.500"/><circle cx="6.500" cy="12" r="2.500"/><circle cx="17.500" cy="18.500" r="2.500"/><path d="m8.700 10.700 6.600-3.900M8.700 13.300l6.600 3.900"/>',
	);
	if ( ! isset( $paths[ $name ] ) ) {
		return '';
	}
	return sprintf(
		'<svg class="qp-icon qp-icon--%1$s" width="%2$d" height="%2$d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">%3$s</svg>',
		esc_attr( $name ),
		absint( $size ),
		$paths[ $name ]
	);
}

/**
 * Social links that have been filled in.
 *
 * @return array<string,string>
 */
function qp_socials() {
	$out = array();
	foreach ( array( 'instagram', 'facebook', 'youtube' ) as $network ) {
		$url = qp_mod( $network );
		if ( $url ) {
			$out[ $network ] = $url;
		}
	}
	return $out;
}

/**
 * Print social icon links.
 */
function qp_social_links() {
	$socials = qp_socials();
	if ( ! $socials ) {
		return;
	}
	echo '<ul class="qp-social">';
	foreach ( $socials as $network => $url ) {
		printf(
			'<li><a href="%s" target="_blank" rel="noopener" aria-label="%s">%s</a></li>',
			esc_url( $url ),
			esc_attr( ucfirst( $network ) ),
			qp_icon( $network, 20 ) // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
		);
	}
	echo '</ul>';
}

/**
 * Section heading block used across the site.
 *
 * @param string $eyebrow Small label.
 * @param string $title   Heading.
 * @param string $url     Optional "view all" link.
 * @param string $label   Link label.
 */
function qp_section_head( $eyebrow, $title, $url = '', $label = '' ) {
	echo '<header class="qp-head">';
	echo '<div>';
	if ( $eyebrow ) {
		echo '<p class="qp-eyebrow">' . esc_html( $eyebrow ) . '</p>';
	}
	echo '<h2 class="qp-head__title">' . esc_html( $title ) . '</h2>';
	echo '</div>';
	if ( $url ) {
		printf(
			'<a class="qp-link" href="%s">%s %s</a>',
			esc_url( $url ),
			esc_html( $label ? $label : __( 'View all', 'quraishi' ) ),
			qp_icon( 'arrow', 16 ) // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		);
	}
	echo '</header>';
}

/**
 * Homepage promotional banner (1 or 2). Hidden when its heading is empty.
 *
 * @param int $n Banner number.
 */
function qp_promo_banner( $n ) {
	$n       = (int) $n;
	$heading = qp_mod( "promo{$n}_heading" );
	if ( ! $heading ) {
		return;
	}
	$image    = qp_mod_image( "promo{$n}_image", 'qp-banner', array( 'sizes' => '(min-width: 900px) 50vw, 100vw' ) );
	$fallback = 1 === $n ? qp_cat_url( 'attars' ) : qp_shop_url();
	$url      = qp_mod( "promo{$n}_url" ) ? qp_mod( "promo{$n}_url" ) : $fallback;
	?>
	<section class="qp-section qp-promo qp-promo--<?php echo esc_attr( $n ); ?><?php echo $image ? '' : ' qp-promo--noimg'; ?>">
		<div class="qp-container">
			<div class="qp-promo__card">
				<?php if ( $image ) : ?>
					<div class="qp-promo__media"><?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
				<?php endif; ?>
				<div class="qp-promo__copy">
					<?php if ( qp_mod( "promo{$n}_eyebrow" ) ) : ?>
						<p class="qp-eyebrow qp-eyebrow--gold"><?php echo esc_html( qp_mod( "promo{$n}_eyebrow" ) ); ?></p>
					<?php endif; ?>
					<h2 class="qp-display"><?php echo esc_html( $heading ); ?></h2>
					<?php if ( qp_mod( "promo{$n}_text" ) ) : ?>
						<p><?php echo esc_html( qp_mod( "promo{$n}_text" ) ); ?></p>
					<?php endif; ?>
					<?php if ( qp_mod( "promo{$n}_btn" ) ) : ?>
						<a class="qp-btn qp-btn--gold" href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( qp_mod( "promo{$n}_btn" ) ); ?></a>
					<?php endif; ?>
				</div>
			</div>
		</div>
	</section>
	<?php
}
