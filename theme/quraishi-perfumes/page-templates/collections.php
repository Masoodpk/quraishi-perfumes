<?php
/**
 * Template Name: Collections
 *
 * Lists every product category. Add, rename or remove categories in
 * Products > Categories and this page follows.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

get_header();

$qp_terms = array();
if ( taxonomy_exists( 'product_cat' ) ) {
	$qp_terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => false,
			'parent'     => 0,
			'exclude'    => array( (int) get_option( 'default_product_cat' ) ),
		)
	);
	if ( is_wp_error( $qp_terms ) ) {
		$qp_terms = array();
	}
}
?>
<main id="main" class="qp-main">
	<div class="qp-container">
		<header class="qp-pagehead qp-pagehead--center">
			<p class="qp-eyebrow"><?php esc_html_e( 'Browse', 'quraishi' ); ?></p>
			<h1 class="qp-pagehead__title"><?php the_title(); ?></h1>
		</header>

		<?php if ( $qp_terms ) : ?>
			<ul class="qp-tiles qp-tiles--all">
				<?php
				foreach ( $qp_terms as $qp_term ) :
					$qp_thumb = absint( get_term_meta( $qp_term->term_id, 'thumbnail_id', true ) );
					?>
					<li>
						<a class="qp-tile" href="<?php echo esc_url( get_term_link( $qp_term ) ); ?>">
							<?php
							if ( $qp_thumb ) {
								echo wp_get_attachment_image( $qp_thumb, 'qp-square', false, array( 'sizes' => '(min-width: 900px) 25vw, 50vw' ) );
							}
							?>
							<span class="qp-tile__label">
								<span class="qp-tile__name"><?php echo esc_html( $qp_term->name ); ?></span>
								<span class="qp-tile__cta">
									<?php
									/* translators: %d: number of perfumes */
									echo esc_html( sprintf( _n( '%d perfume', '%d perfumes', $qp_term->count, 'quraishi' ), $qp_term->count ) );
									?>
								</span>
							</span>
						</a>
					</li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
