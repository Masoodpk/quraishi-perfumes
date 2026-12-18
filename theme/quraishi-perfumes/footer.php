<?php
/**
 * Site footer.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

$qp_address = qp_mod( 'address' );
$qp_hours   = qp_mod( 'hours' );
$qp_email   = qp_mod( 'email' );
$qp_phone   = qp_mod( 'phone' );
?>
<footer class="qp-footer">
	<div class="qp-container qp-footer__grid">
		<div class="qp-footer__brand">
			<?php echo qp_logo( 'qp-footer__logo' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php if ( qp_mod( 'footer_about' ) ) : ?>
				<p><?php echo esc_html( qp_mod( 'footer_about' ) ); ?></p>
			<?php endif; ?>
			<?php qp_social_links(); ?>
		</div>

		<?php
		foreach (
			array(
				'footer_shop' => __( 'Shop', 'quraishi' ),
				'footer_help' => __( 'Help', 'quraishi' ),
			) as $qp_location => $qp_title
		) :
			if ( ! has_nav_menu( $qp_location ) ) {
				continue;
			}
			?>
			<nav class="qp-footer__col" aria-label="<?php echo esc_attr( $qp_title ); ?>">
				<h2 class="qp-footer__title"><?php echo esc_html( $qp_title ); ?></h2>
				<?php
				wp_nav_menu(
					array(
						'theme_location' => $qp_location,
						'container'      => false,
						'depth'          => 1,
						'menu_class'     => 'qp-footer__menu',
					)
				);
				?>
			</nav>
		<?php endforeach; ?>

		<div class="qp-footer__col">
			<h2 class="qp-footer__title"><?php esc_html_e( 'Contact', 'quraishi' ); ?></h2>
			<ul class="qp-contactlist">
				<?php if ( qp_wa_number() ) : ?>
					<li><?php echo qp_icon( 'whatsapp', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><a href="<?php echo esc_attr( qp_wa_url( (string) qp_mod( 'wa_general' ) ) ); ?>" target="_blank" rel="noopener"><?php echo esc_html( '+' . qp_wa_number() ); ?></a></li>
				<?php endif; ?>
				<?php if ( $qp_phone ) : ?>
					<li><?php echo qp_icon( 'phone', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><a href="<?php echo esc_url( 'tel:' . preg_replace( '/[^\d+]/', '', $qp_phone ) ); ?>"><?php echo esc_html( $qp_phone ); ?></a></li>
				<?php endif; ?>
				<?php if ( $qp_email ) : ?>
					<li><?php echo qp_icon( 'mail', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><a href="<?php echo esc_url( 'mailto:' . $qp_email ); ?>"><?php echo esc_html( $qp_email ); ?></a></li>
				<?php endif; ?>
				<?php if ( $qp_address ) : ?>
					<li><?php echo qp_icon( 'pin', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php echo nl2br( esc_html( $qp_address ) ); ?></span></li>
				<?php endif; ?>
				<?php if ( $qp_hours ) : ?>
					<li><?php echo qp_icon( 'clock', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php echo nl2br( esc_html( $qp_hours ) ); ?></span></li>
				<?php endif; ?>
			</ul>
		</div>
	</div>

	<div class="qp-container qp-footer__base">
		<p>&copy; <?php echo esc_html( gmdate( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); ?>. <?php esc_html_e( 'All rights reserved.', 'quraishi' ); ?></p>
		<p><?php esc_html_e( 'Orders are placed and confirmed on WhatsApp.', 'quraishi' ); ?></p>
	</div>
</footer>

<div class="qp-toast" role="status" aria-live="polite" hidden></div>
<?php wp_footer(); ?>
</body>
</html>
