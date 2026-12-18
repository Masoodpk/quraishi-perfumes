<?php
/**
 * Basic SEO output. If Rank Math or Yoast SEO is active, they take over and
 * this file prints nothing (no duplicate tags). WooCommerce itself prints
 * Product structured data; WordPress provides the XML sitemap and robots.txt.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether a dedicated SEO plugin is handling meta tags.
 */
function qp_seo_plugin_active() {
	return defined( 'RANK_MATH_VERSION' ) || defined( 'WPSEO_VERSION' ) || defined( 'AIOSEO_VERSION' ) || defined( 'SEOPRESS_VERSION' );
}

/**
 * Description for the current page.
 */
function qp_meta_description() {
	$text = '';
	if ( is_singular() ) {
		$post = get_queried_object();
		$text = has_excerpt( $post ) ? get_the_excerpt( $post ) : wp_strip_all_tags( strip_shortcodes( $post->post_content ) );
	} elseif ( is_tax() || is_category() || is_tag() ) {
		$text = term_description();
	}
	if ( ! $text || is_front_page() ) {
		$text = qp_mod( 'hero_text' ) ? qp_mod( 'hero_text' ) : get_bloginfo( 'description' );
	}
	return wp_html_excerpt( trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( $text ) ) ), 158, '…' );
}

add_action(
	'wp_head',
	function () {
		if ( qp_seo_plugin_active() ) {
			return;
		}

		$title       = wp_get_document_title();
		$description = qp_meta_description();
		$url         = is_singular() ? get_permalink() : home_url( add_query_arg( array() ) );
		$image       = '';

		if ( is_singular() && has_post_thumbnail() ) {
			$image = get_the_post_thumbnail_url( null, 'large' );
		} elseif ( absint( qp_mod( 'hero_image' ) ) ) {
			$image = wp_get_attachment_image_url( absint( qp_mod( 'hero_image' ) ), 'large' );
		}

		if ( $description ) {
			echo '<meta name="description" content="' . esc_attr( $description ) . '">' . "\n";
		}
		echo '<meta property="og:site_name" content="' . esc_attr( get_bloginfo( 'name' ) ) . '">' . "\n";
		echo '<meta property="og:type" content="' . ( function_exists( 'is_product' ) && is_product() ? 'product' : 'website' ) . '">' . "\n";
		echo '<meta property="og:title" content="' . esc_attr( $title ) . '">' . "\n";
		echo '<meta property="og:description" content="' . esc_attr( $description ) . '">' . "\n";
		echo '<meta property="og:url" content="' . esc_url( $url ) . '">' . "\n";
		if ( ! $image ) {
			// Default link preview for WhatsApp, Instagram and Facebook: the logo on black.
			$image = qp_brand_img( 'share.jpg' );
			echo '<meta property="og:image:width" content="1200">' . "\n";
			echo '<meta property="og:image:height" content="630">' . "\n";
		}
		echo '<meta property="og:image" content="' . esc_url( $image ) . '">' . "\n";
		echo '<meta name="twitter:card" content="summary_large_image">' . "\n";

		if ( is_front_page() ) {
			$org = array(
				'@context' => 'https://schema.org',
				'@type'    => 'Store',
				'name'     => get_bloginfo( 'name' ),
				'url'      => home_url( '/' ),
			);
			$org['logo']  = qp_logo_src()[0];
			$org['image'] = $image;
			if ( qp_mod( 'email' ) ) {
				$org['email'] = qp_mod( 'email' );
			}
			if ( qp_wa_number() ) {
				$org['telephone'] = '+' . qp_wa_number();
			}
			if ( qp_mod( 'address' ) ) {
				$org['address'] = qp_mod( 'address' );
			}
			if ( qp_mod( 'hours' ) ) {
				$org['openingHours'] = qp_mod( 'hours' );
			}
			$same = array_values( qp_socials() );
			if ( $same ) {
				$org['sameAs'] = $same;
			}
			echo '<script type="application/ld+json">' . wp_json_encode( $org, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . '</script>' . "\n";
		}
	},
	5
);

// Keep filtered and sorted catalogue URLs out of the index (duplicate content).
add_filter(
	'wp_robots',
	function ( $robots ) {
		if ( function_exists( 'qp_has_active_filters' ) && ( qp_has_active_filters() || isset( $_GET['orderby'] ) ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			$robots['noindex'] = true;
			$robots['follow']  = true;
		}
		if ( function_exists( 'is_cart' ) && is_cart() ) {
			$robots['noindex'] = true;
		}
		return $robots;
	}
);

// robots.txt: keep cart and internal search out of crawls.
add_filter(
	'robots_txt',
	function ( $output, $is_public ) {
		if ( $is_public ) {
			$output .= "Disallow: /cart/\nDisallow: /checkout/\nDisallow: /my-account/\nDisallow: /*?add-to-cart=\n";
		}
		return $output;
	},
	10,
	2
);
