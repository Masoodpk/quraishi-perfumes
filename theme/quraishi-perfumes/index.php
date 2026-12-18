<?php
/**
 * Fallback template: pages, posts, search results.
 *
 * @package Quraishi
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="main" class="qp-main">
	<div class="qp-container qp-prose-wrap">
		<?php if ( have_posts() ) : ?>
			<?php if ( ! is_singular() ) : ?>
				<header class="qp-pagehead">
					<h1 class="qp-pagehead__title">
						<?php
						if ( is_search() ) {
							/* translators: %s: search term */
							printf( esc_html__( 'Results for “%s”', 'quraishi' ), esc_html( get_search_query() ) );
						} elseif ( is_archive() ) {
							the_archive_title();
						} else {
							esc_html_e( 'Journal', 'quraishi' );
						}
						?>
					</h1>
				</header>
			<?php endif; ?>

			<?php
			while ( have_posts() ) :
				the_post();
				if ( is_singular() ) :
					?>
					<article <?php post_class( 'qp-article' ); ?>>
						<header class="qp-pagehead">
							<h1 class="qp-pagehead__title"><?php the_title(); ?></h1>
						</header>
						<div class="qp-prose">
							<?php the_content(); ?>
						</div>
					</article>
				<?php else : ?>
					<article <?php post_class( 'qp-listitem' ); ?>>
						<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
						<div class="qp-prose"><?php the_excerpt(); ?></div>
					</article>
					<?php
				endif;
			endwhile;
			the_posts_pagination();
			?>
		<?php else : ?>
			<header class="qp-pagehead">
				<h1 class="qp-pagehead__title"><?php esc_html_e( 'Nothing found', 'quraishi' ); ?></h1>
				<p><a class="qp-btn qp-btn--dark" href="<?php echo esc_url( qp_shop_url() ); ?>"><?php esc_html_e( 'Browse perfumes', 'quraishi' ); ?></a></p>
			</header>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
