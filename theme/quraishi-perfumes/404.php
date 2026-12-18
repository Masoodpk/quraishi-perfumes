<?php
/**
 * Not found.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="main" class="qp-main">
	<div class="qp-container qp-prose-wrap">
		<header class="qp-pagehead qp-pagehead--center">
			<p class="qp-eyebrow">404</p>
			<h1 class="qp-pagehead__title"><?php esc_html_e( 'This page could not be found', 'quraishi' ); ?></h1>
			<p><?php esc_html_e( 'The page may have moved. Our perfumes are still here.', 'quraishi' ); ?></p>
			<p><a class="qp-btn qp-btn--dark" href="<?php echo esc_url( qp_shop_url() ); ?>"><?php esc_html_e( 'Browse perfumes', 'quraishi' ); ?></a></p>
		</header>
	</div>
</main>
<?php
get_footer();
