<?php
/**
 * Quraishi Perfumes theme bootstrap.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

define( 'QP_VERSION', '1.2.0' );
define( 'QP_DIR', get_template_directory() );
define( 'QP_URI', get_template_directory_uri() );

require QP_DIR . '/inc/helpers.php';
require QP_DIR . '/inc/setup.php';
require QP_DIR . '/inc/customizer.php';
require QP_DIR . '/inc/seo.php';
require QP_DIR . '/inc/newsletter.php';
require QP_DIR . '/inc/activation.php';

/**
 * Everything below needs WooCommerce. Without it the theme still renders
 * pages, and an admin notice asks for the plugin to be activated.
 */
function qp_has_woocommerce() {
	return class_exists( 'WooCommerce' );
}

if ( qp_has_woocommerce() ) {
	require QP_DIR . '/inc/woocommerce.php';
	require QP_DIR . '/inc/whatsapp.php';
}

add_action(
	'admin_notices',
	function () {
		if ( ! current_user_can( 'activate_plugins' ) ) {
			return;
		}
		if ( ! qp_has_woocommerce() ) {
			echo '<div class="notice notice-error"><p>' . esc_html__( 'Quraishi Perfumes theme needs the WooCommerce plugin. Please install and activate WooCommerce.', 'quraishi' ) . '</p></div>';
		} elseif ( '' === qp_wa_number() ) {
			printf(
				'<div class="notice notice-warning"><p>%s <a href="%s">%s</a></p></div>',
				esc_html__( 'WhatsApp ordering is not ready: no WhatsApp number has been saved yet.', 'quraishi' ),
				esc_url( admin_url( 'customize.php?autofocus[section]=qp_contact' ) ),
				esc_html__( 'Add the WhatsApp number', 'quraishi' )
			);
		}
	}
);
