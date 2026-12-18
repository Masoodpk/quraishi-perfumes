<?php
/**
 * Newsletter sign-up. Emails are stored in WordPress and listed under
 * WooCommerce > Newsletter, ready to copy into WhatsApp broadcast or an
 * email tool. No third-party service is required.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Handle the sign-up (AJAX, nonce verified, rate limited).
 */
function qp_handle_subscribe() {
	if ( ! check_ajax_referer( 'qp_subscribe', 'nonce', false ) ) {
		wp_send_json_error( array( 'message' => __( 'Please refresh the page and try again.', 'quraishi' ) ), 403 );
	}

	// Honeypot: real visitors leave this empty.
	if ( ! empty( $_POST['website'] ) ) {
		wp_send_json_success();
	}

	$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	if ( ! is_email( $email ) ) {
		wp_send_json_error( array( 'message' => __( 'Please enter a valid email address.', 'quraishi' ) ), 400 );
	}

	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$key = 'qp_sub_' . md5( $ip );
	$hit = (int) get_transient( $key );
	if ( $hit >= 5 ) {
		wp_send_json_error( array( 'message' => __( 'Too many attempts. Please try later.', 'quraishi' ) ), 429 );
	}
	set_transient( $key, $hit + 1, HOUR_IN_SECONDS );

	$list = get_option( 'qp_subscribers', array() );
	if ( ! is_array( $list ) ) {
		$list = array();
	}
	if ( ! isset( $list[ $email ] ) && count( $list ) < 20000 ) {
		$list[ $email ] = gmdate( 'Y-m-d' );
		update_option( 'qp_subscribers', $list, false );
	}

	wp_send_json_success();
}
add_action( 'wp_ajax_qp_subscribe', 'qp_handle_subscribe' );
add_action( 'wp_ajax_nopriv_qp_subscribe', 'qp_handle_subscribe' );

/**
 * Print the sign-up form.
 */
function qp_newsletter_form() {
	?>
	<form class="qp-news__form" data-qp-news novalidate>
		<label class="screen-reader-text" for="qp-news-email"><?php esc_html_e( 'Email address', 'quraishi' ); ?></label>
		<input id="qp-news-email" type="email" name="email" required autocomplete="email" placeholder="<?php esc_attr_e( 'Your email address', 'quraishi' ); ?>">
		<input type="text" name="website" tabindex="-1" autocomplete="off" class="qp-hp" aria-hidden="true">
		<input type="hidden" name="nonce" value="<?php echo esc_attr( wp_create_nonce( 'qp_subscribe' ) ); ?>">
		<button type="submit" class="qp-btn qp-btn--gold"><?php esc_html_e( 'Subscribe', 'quraishi' ); ?></button>
		<p class="qp-news__msg" role="status" aria-live="polite"></p>
	</form>
	<?php
}

// Admin list.
add_action(
	'admin_menu',
	function () {
		add_submenu_page(
			'woocommerce',
			__( 'Newsletter subscribers', 'quraishi' ),
			__( 'Newsletter', 'quraishi' ),
			'manage_woocommerce',
			'qp-subscribers',
			'qp_subscribers_page'
		);
	},
	99
);

/**
 * Subscribers screen.
 */
function qp_subscribers_page() {
	if ( ! current_user_can( 'manage_woocommerce' ) ) {
		return;
	}
	$list = get_option( 'qp_subscribers', array() );
	$list = is_array( $list ) ? $list : array();
	echo '<div class="wrap"><h1>' . esc_html__( 'Newsletter subscribers', 'quraishi' ) . '</h1>';
	/* translators: %d: number of subscribers */
	echo '<p>' . esc_html( sprintf( _n( '%d subscriber', '%d subscribers', count( $list ), 'quraishi' ), count( $list ) ) ) . '</p>';
	echo '<textarea readonly rows="16" style="width:100%;max-width:560px" onclick="this.select()">' . esc_textarea( implode( "\n", array_keys( $list ) ) ) . '</textarea>';
	echo '<p class="description">' . esc_html__( 'Tap the box to select all addresses, then copy.', 'quraishi' ) . '</p></div>';
}
