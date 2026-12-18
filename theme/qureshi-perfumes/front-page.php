<?php
/**
 * Homepage. Every text, image and link comes from the Customizer
 * (Shop Settings) or from live WooCommerce products and categories.
 *
 * @package Qureshi
 */

defined( 'ABSPATH' ) || exit;

get_header();

$qp_wc       = qp_has_woocommerce();
$qp_shop     = qp_shop_url();
$qp_hero_url = qp_mod( 'hero_url' ) ? qp_mod( 'hero_url' ) : $qp_shop;
$qp_hero_img = qp_mod_image(
	'hero_image',
	'qp-hero',
	array(
		'class'         => 'qp-hero__img',
		'loading'       => 'eager',
		'fetchpriority' => 'high',
		'sizes'         => '(min-width: 900px) 50vw, 100vw',
	)
);
?>
<main id="main" class="qp-main qp-main--home">

	<!-- Hero -->
	<section class="qp-hero">
		<div class="qp-container qp-hero__grid">
			<div class="qp-hero__copy">
				<?php if ( qp_mod( 'hero_eyebrow' ) ) : ?>
					<p class="qp-eyebrow qp-eyebrow--gold"><?php echo esc_html( qp_mod( 'hero_eyebrow' ) ); ?></p>
				<?php endif; ?>
				<h1 class="qp-hero__title"><?php echo esc_html( qp_mod( 'hero_heading' ) ); ?></h1>
				<?php if ( qp_mod( 'hero_text' ) ) : ?>
					<p class="qp-hero__text"><?php echo esc_html( qp_mod( 'hero_text' ) ); ?></p>
				<?php endif; ?>
				<div class="qp-hero__actions">
					<?php if ( qp_mod( 'hero_btn' ) ) : ?>
						<a class="qp-btn qp-btn--gold" href="<?php echo esc_url( $qp_hero_url ); ?>"><?php echo esc_html( qp_mod( 'hero_btn' ) ); ?></a>
					<?php endif; ?>
					<a class="qp-btn qp-btn--ghost-light" href="<?php echo esc_attr( qp_wa_url( (string) qp_mod( 'wa_general' ) ) ); ?>" target="_blank" rel="noopener">
						<?php echo qp_icon( 'whatsapp', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						<span><?php esc_html_e( 'Ask on WhatsApp', 'qureshi' ); ?></span>
					</a>
				</div>
			</div>
			<div class="qp-hero__media<?php echo $qp_hero_img ? '' : ' qp-hero__media--art'; ?>">
				<?php
				if ( $qp_hero_img ) {
					echo $qp_hero_img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image.
				} else {
					printf( '<img class="qp-hero__art" src="%s" width="520" height="640" alt="" fetchpriority="high">', esc_url( QP_URI . '/assets/img/bottle.svg' ) );
				}
				?>
			</div>
		</div>
	</section>

	<?php if ( $qp_wc ) : ?>

		<?php
		// Featured collections.
		$qp_tiles = array();
		foreach ( array( 1, 2, 3, 4 ) as $qp_n ) {
			$qp_slug = qp_mod( 'collection_' . $qp_n );
			$qp_term = $qp_slug ? get_term_by( 'slug', $qp_slug, 'product_cat' ) : false;
			if ( $qp_term ) {
				$qp_tiles[] = $qp_term;
			}
		}
		if ( $qp_tiles ) :
			$qp_collections_page = get_page_by_path( 'collections' );
			?>
			<section class="qp-section qp-collections">
				<div class="qp-container">
					<?php qp_section_head( __( 'Collections', 'qureshi' ), qp_mod( 'collections_head' ), $qp_collections_page ? get_permalink( $qp_collections_page ) : '', __( 'All collections', 'qureshi' ) ); ?>
					<ul class="qp-tiles">
						<?php
						foreach ( $qp_tiles as $qp_term ) :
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
										<span class="qp-tile__cta"><?php esc_html_e( 'Explore', 'qureshi' ); ?></span>
									</span>
								</a>
							</li>
						<?php endforeach; ?>
					</ul>
				</div>
			</section>
		<?php endif; ?>

		<?php
		// Signature selection: products marked "Featured" (the star) in WooCommerce.
		qp_product_row(
			array(
				'eyebrow' => __( 'Featured', 'qureshi' ),
				'title'   => __( 'Signature selection', 'qureshi' ),
				'url'     => add_query_arg( 'qp_featured', '1', $qp_shop ),
				'query'   => array( 'featured' => true ),
			)
		);

		// Best sellers: the Best Sellers category, otherwise most ordered.
		$qp_done = qp_product_row(
			array(
				'eyebrow' => __( 'Most loved', 'qureshi' ),
				'title'   => __( 'Best-selling perfumes', 'qureshi' ),
				'url'     => qp_cat_url( 'best-sellers' ),
				'query'   => array( 'category' => array( 'best-sellers' ) ),
			)
		);
		if ( ! $qp_done ) {
			qp_product_row(
				array(
					'eyebrow' => __( 'Most loved', 'qureshi' ),
					'title'   => __( 'Best-selling perfumes', 'qureshi' ),
					'url'     => add_query_arg( 'orderby', 'popularity', $qp_shop ),
					'query'   => array(
						'orderby'  => 'meta_value_num',
						'meta_key' => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
						'order'    => 'DESC',
					),
				)
			);
		}

		// New arrivals: the New Arrivals category, otherwise the newest products.
		$qp_done = qp_product_row(
			array(
				'eyebrow' => __( 'Just in', 'qureshi' ),
				'title'   => __( 'New arrivals', 'qureshi' ),
				'url'     => qp_cat_url( 'new-arrivals' ),
				'query'   => array( 'category' => array( 'new-arrivals' ) ),
				'class'   => 'qp-row--tint',
			)
		);
		if ( ! $qp_done ) {
			qp_product_row(
				array(
					'eyebrow' => __( 'Just in', 'qureshi' ),
					'title'   => __( 'New arrivals', 'qureshi' ),
					'url'     => add_query_arg( 'orderby', 'date', $qp_shop ),
					'class'   => 'qp-row--tint',
				)
			);
		}
		?>

		<?php
		// Promo banner 1.
		qp_promo_banner( 1 );

		$qp_rows = array(
			'mens-perfumes'   => array( __( 'For him', 'qureshi' ), __( "Men's perfumes", 'qureshi' ) ),
			'womens-perfumes' => array( __( 'For her', 'qureshi' ), __( "Women's perfumes", 'qureshi' ) ),
			'unisex-perfumes' => array( __( 'For everyone', 'qureshi' ), __( 'Unisex perfumes', 'qureshi' ) ),
		);
		foreach ( $qp_rows as $qp_slug => $qp_labels ) {
			qp_product_row(
				array(
					'eyebrow' => $qp_labels[0],
					'title'   => $qp_labels[1],
					'url'     => qp_cat_url( $qp_slug ),
					'query'   => array( 'category' => array( $qp_slug ) ),
				)
			);
		}

		// Arabic and Oud.
		qp_product_row(
			array(
				'eyebrow' => __( 'Tradition', 'qureshi' ),
				'title'   => __( 'Arabic & Oud collection', 'qureshi' ),
				'url'     => qp_cat_url( 'oud-collection' ),
				'query'   => array( 'category' => array( 'arabic-perfumes', 'oud-collection' ) ),
				'class'   => 'qp-row--dark',
			)
		);

		// Promo banner 2.
		qp_promo_banner( 2 );
		?>

	<?php endif; ?>

	<!-- About -->
	<?php
	if ( qp_mod( 'about_heading' ) ) :
		$qp_about_img  = qp_mod_image( 'about_image', 'qp-banner', array( 'sizes' => '(min-width: 900px) 50vw, 100vw' ) );
		$qp_about_page = get_page_by_path( 'about-us' );
		?>
		<section class="qp-section qp-about<?php echo $qp_about_img ? '' : ' qp-about--noimg'; ?>">
			<div class="qp-container qp-about__grid">
				<?php if ( $qp_about_img ) : ?>
					<div class="qp-about__media"><?php echo $qp_about_img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
				<?php endif; ?>
				<div class="qp-about__copy">
					<?php if ( qp_mod( 'about_eyebrow' ) ) : ?>
						<p class="qp-eyebrow"><?php echo esc_html( qp_mod( 'about_eyebrow' ) ); ?></p>
					<?php endif; ?>
					<h2 class="qp-display"><?php echo esc_html( qp_mod( 'about_heading' ) ); ?></h2>
					<p class="qp-lede"><?php echo nl2br( esc_html( qp_mod( 'about_text' ) ) ); ?></p>
					<?php if ( $qp_about_page && qp_mod( 'about_btn' ) ) : ?>
						<a class="qp-link" href="<?php echo esc_url( get_permalink( $qp_about_page ) ); ?>"><?php echo esc_html( qp_mod( 'about_btn' ) ); ?> <?php echo qp_icon( 'arrow', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
					<?php endif; ?>
				</div>
			</div>
		</section>
	<?php endif; ?>

	<!-- Why choose us -->
	<?php
	$qp_why   = array();
	$qp_icons = array( 1 => 'gem', 2 => 'drop', 3 => 'chat', 4 => 'check' );
	foreach ( array( 1, 2, 3, 4 ) as $qp_n ) {
		if ( qp_mod( "why{$qp_n}_title" ) ) {
			$qp_why[] = array( $qp_icons[ $qp_n ], qp_mod( "why{$qp_n}_title" ), qp_mod( "why{$qp_n}_text" ) );
		}
	}
	if ( $qp_why ) :
		?>
		<section class="qp-section qp-why">
			<div class="qp-container">
				<?php if ( qp_mod( 'why_heading' ) ) : ?>
					<h2 class="qp-display qp-center"><?php echo esc_html( qp_mod( 'why_heading' ) ); ?></h2>
				<?php endif; ?>
				<ul class="qp-why__grid">
					<?php foreach ( $qp_why as $qp_item ) : ?>
						<li>
							<?php echo qp_icon( $qp_item[0], 30 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
							<h3><?php echo esc_html( $qp_item[1] ); ?></h3>
							<p><?php echo esc_html( $qp_item[2] ); ?></p>
						</li>
					<?php endforeach; ?>
				</ul>
			</div>
		</section>
	<?php endif; ?>

	<!-- Testimonials -->
	<?php
	$qp_reviews = array();
	foreach ( array( 1, 2, 3 ) as $qp_n ) {
		if ( qp_mod( "testi{$qp_n}_quote" ) ) {
			$qp_reviews[] = array( qp_mod( "testi{$qp_n}_quote" ), qp_mod( "testi{$qp_n}_name" ) );
		}
	}
	if ( $qp_reviews ) :
		?>
		<section class="qp-section qp-testi">
			<div class="qp-container">
				<h2 class="qp-display qp-center"><?php echo esc_html( qp_mod( 'testi_heading' ) ); ?></h2>
				<ul class="qp-testi__grid">
					<?php foreach ( $qp_reviews as $qp_review ) : ?>
						<li>
							<figure>
								<blockquote><p><?php echo esc_html( $qp_review[0] ); ?></p></blockquote>
								<?php if ( $qp_review[1] ) : ?>
									<figcaption><?php echo esc_html( $qp_review[1] ); ?></figcaption>
								<?php endif; ?>
							</figure>
						</li>
					<?php endforeach; ?>
				</ul>
			</div>
		</section>
	<?php endif; ?>

	<!-- Instagram -->
	<?php
	$qp_insta = array();
	foreach ( range( 1, 6 ) as $qp_n ) {
		$qp_img = qp_mod_image( 'insta_' . $qp_n, 'qp-square', array( 'sizes' => '(min-width: 900px) 16vw, 33vw' ) );
		if ( $qp_img ) {
			$qp_insta[] = $qp_img;
		}
	}
	$qp_insta_url = qp_mod( 'instagram' );
	if ( $qp_insta || $qp_insta_url ) :
		?>
		<section class="qp-section qp-insta">
			<div class="qp-container">
				<?php qp_section_head( __( 'Instagram', 'qureshi' ), qp_mod( 'insta_heading' ), $qp_insta_url, __( 'Open Instagram', 'qureshi' ) ); ?>
				<?php if ( $qp_insta ) : ?>
					<ul class="qp-insta__grid">
						<?php foreach ( $qp_insta as $qp_img ) : ?>
							<li>
								<?php if ( $qp_insta_url ) : ?>
									<a href="<?php echo esc_url( $qp_insta_url ); ?>" target="_blank" rel="noopener" aria-label="<?php esc_attr_e( 'View on Instagram', 'qureshi' ); ?>"><?php echo $qp_img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
								<?php else : ?>
									<?php echo $qp_img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
								<?php endif; ?>
							</li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
			</div>
		</section>
	<?php endif; ?>

	<!-- WhatsApp contact -->
	<section class="qp-section qp-cta">
		<div class="qp-container qp-cta__inner">
			<div>
				<p class="qp-eyebrow qp-eyebrow--gold"><?php esc_html_e( 'WhatsApp', 'qureshi' ); ?></p>
				<h2 class="qp-display"><?php echo esc_html( qp_mod( 'cta_heading' ) ); ?></h2>
				<?php if ( qp_mod( 'cta_text' ) ) : ?>
					<p class="qp-lede"><?php echo esc_html( qp_mod( 'cta_text' ) ); ?></p>
				<?php endif; ?>
			</div>
			<a class="qp-btn qp-btn--wa" href="<?php echo esc_attr( qp_wa_url( (string) qp_mod( 'wa_general' ) ) ); ?>" target="_blank" rel="noopener">
				<?php echo qp_icon( 'whatsapp', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<span><?php esc_html_e( 'Chat on WhatsApp', 'qureshi' ); ?></span>
			</a>
		</div>
	</section>

	<!-- Newsletter -->
	<?php if ( qp_mod( 'news_heading' ) ) : ?>
		<section class="qp-section qp-news">
			<div class="qp-container qp-news__inner">
				<h2 class="qp-display"><?php echo esc_html( qp_mod( 'news_heading' ) ); ?></h2>
				<?php if ( qp_mod( 'news_text' ) ) : ?>
					<p><?php echo esc_html( qp_mod( 'news_text' ) ); ?></p>
				<?php endif; ?>
				<?php qp_newsletter_form(); ?>
			</div>
		</section>
	<?php endif; ?>

	<?php
	// Anything the owner adds to the Home page in the editor (or Elementor) appears here.
	while ( have_posts() ) :
		the_post();
		if ( trim( (string) get_the_content() ) ) :
			?>
			<section class="qp-section"><div class="qp-container qp-prose"><?php the_content(); ?></div></section>
			<?php
		endif;
	endwhile;
	?>
</main>
<?php
get_footer();
