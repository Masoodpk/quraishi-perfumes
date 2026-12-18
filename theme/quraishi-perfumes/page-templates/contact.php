<?php
/**
 * Template Name: Contact
 *
 * Contact details come from Shop Settings, so they stay in sync everywhere.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

get_header();

$qp_rows = array();
if ( qp_wa_number() ) {
	$qp_rows[] = array( 'whatsapp', __( 'WhatsApp', 'quraishi' ), '+' . qp_wa_number(), qp_wa_url( (string) qp_mod( 'wa_general' ) ) );
}
if ( qp_mod( 'phone' ) ) {
	$qp_rows[] = array( 'phone', __( 'Phone', 'quraishi' ), qp_mod( 'phone' ), 'tel:' . preg_replace( '/[^\d+]/', '', qp_mod( 'phone' ) ) );
}
if ( qp_mod( 'email' ) ) {
	$qp_rows[] = array( 'mail', __( 'Email', 'quraishi' ), qp_mod( 'email' ), 'mailto:' . qp_mod( 'email' ) );
}
if ( qp_mod( 'address' ) ) {
	$qp_rows[] = array( 'pin', __( 'Address', 'quraishi' ), qp_mod( 'address' ), '' );
}
if ( qp_mod( 'hours' ) ) {
	$qp_rows[] = array( 'clock', __( 'Business hours', 'quraishi' ), qp_mod( 'hours' ), '' );
}
?>
<main id="main" class="qp-main">
	<div class="qp-container">
		<?php
		while ( have_posts() ) :
			the_post();
			?>
			<header class="qp-pagehead qp-pagehead--center">
				<p class="qp-eyebrow"><?php esc_html_e( 'We are here to help', 'quraishi' ); ?></p>
				<h1 class="qp-pagehead__title"><?php the_title(); ?></h1>
			</header>

			<div class="qp-contact">
				<div class="qp-contact__card">
					<h2 class="qp-display"><?php esc_html_e( 'Message us on WhatsApp', 'quraishi' ); ?></h2>
					<p><?php esc_html_e( 'The quickest way to order, ask about a fragrance or check availability.', 'quraishi' ); ?></p>
					<a class="qp-btn qp-btn--wa" href="<?php echo esc_attr( qp_wa_url( (string) qp_mod( 'wa_general' ) ) ); ?>" target="_blank" rel="noopener">
						<?php echo qp_icon( 'whatsapp', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						<span><?php esc_html_e( 'Chat on WhatsApp', 'quraishi' ); ?></span>
					</a>
					<?php qp_social_links(); ?>
				</div>

				<?php if ( $qp_rows ) : ?>
					<ul class="qp-contact__list">
						<?php foreach ( $qp_rows as $qp_row ) : ?>
							<li>
								<?php echo qp_icon( $qp_row[0], 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
								<div>
									<h3><?php echo esc_html( $qp_row[1] ); ?></h3>
									<?php if ( $qp_row[3] ) : ?>
										<a href="<?php echo 0 === strpos( $qp_row[3], 'https://wa.me/' ) ? esc_attr( $qp_row[3] ) : esc_url( $qp_row[3] ); ?>"<?php echo 0 === strpos( $qp_row[3], 'https://wa.me' ) ? ' target="_blank" rel="noopener"' : ''; ?>><?php echo esc_html( $qp_row[2] ); ?></a>
									<?php else : ?>
										<p><?php echo nl2br( esc_html( $qp_row[2] ) ); ?></p>
									<?php endif; ?>
								</div>
							</li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
			</div>

			<?php if ( trim( (string) get_the_content() ) ) : ?>
				<div class="qp-prose qp-prose--center"><?php the_content(); ?></div>
			<?php endif; ?>
		<?php endwhile; ?>
	</div>
</main>
<?php
get_footer();
