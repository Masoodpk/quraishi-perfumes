<?php
/**
 * Shop, category and search listing with filters.
 *
 * @package Qureshi
 * @version 8.6.0
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

$qp_shop_url = qp_shop_url();
$qp_term     = is_product_taxonomy() ? get_queried_object() : null;

// On a category page the category filter starts on that category.
$qp_current = array();
foreach ( qp_filter_taxonomies() as $qp_key => $qp_taxonomy ) {
	$qp_current[ $qp_key ] = qp_filter_value( $qp_key );
	if ( '' === $qp_current[ $qp_key ] && $qp_term && $qp_term->taxonomy === $qp_taxonomy ) {
		$qp_current[ $qp_key ] = $qp_term->slug;
	}
}

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- public, read-only catalogue filters.
$qp_min     = isset( $_GET['min_price'] ) && '' !== $_GET['min_price'] ? absint( wp_unslash( $_GET['min_price'] ) ) : '';
$qp_max     = isset( $_GET['max_price'] ) && '' !== $_GET['max_price'] ? absint( wp_unslash( $_GET['max_price'] ) ) : '';
$qp_orderby = isset( $_GET['orderby'] ) ? wc_clean( wp_unslash( $_GET['orderby'] ) ) : 'menu_order';
// phpcs:enable

$qp_selects = array(
	'qp_cat'    => __( 'Category', 'qureshi' ),
	'qp_brand'  => __( 'Brand', 'qureshi' ),
	'qp_gender' => __( 'Gender', 'qureshi' ),
	'qp_family' => __( 'Fragrance type', 'qureshi' ),
	'qp_conc'   => __( 'Concentration', 'qureshi' ),
);
$qp_taxmap  = qp_filter_taxonomies();

$qp_sorts = array(
	'menu_order' => __( 'Recommended', 'qureshi' ),
	'date'       => __( 'Newest first', 'qureshi' ),
	'price'      => __( 'Price: low to high', 'qureshi' ),
	'price-desc' => __( 'Price: high to low', 'qureshi' ),
	'popularity' => __( 'Most popular', 'qureshi' ),
);

do_action( 'woocommerce_before_main_content' );
?>

<header class="qp-pagehead qp-pagehead--shop">
	<?php woocommerce_breadcrumb(); ?>
	<h1 class="qp-pagehead__title"><?php woocommerce_page_title(); ?></h1>
	<?php do_action( 'woocommerce_archive_description' ); ?>
</header>

<div class="qp-shop">
	<aside class="qp-filters" id="qp-filters" aria-label="<?php esc_attr_e( 'Filter perfumes', 'qureshi' ); ?>">
		<div class="qp-filters__top">
			<h2><?php esc_html_e( 'Filter', 'qureshi' ); ?></h2>
			<button class="qp-iconbtn" type="button" data-qp-close aria-label="<?php esc_attr_e( 'Close filters', 'qureshi' ); ?>"><?php echo qp_icon( 'close', 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
		</div>

		<form class="qp-filters__form" id="qp-filter-form" method="get" action="<?php echo esc_url( $qp_shop_url ); ?>">
			<div class="qp-field">
				<label for="qp-f-s"><?php esc_html_e( 'Search', 'qureshi' ); ?></label>
				<input id="qp-f-s" type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'Perfume name', 'qureshi' ); ?>">
				<input type="hidden" name="post_type" value="product">
			</div>

			<?php
			foreach ( $qp_selects as $qp_key => $qp_label ) :
				$qp_terms = qp_filter_terms( $qp_taxmap[ $qp_key ] );
				if ( ! $qp_terms ) {
					continue;
				}
				?>
				<div class="qp-field">
					<label for="qp-f-<?php echo esc_attr( $qp_key ); ?>"><?php echo esc_html( $qp_label ); ?></label>
					<select id="qp-f-<?php echo esc_attr( $qp_key ); ?>" name="<?php echo esc_attr( $qp_key ); ?>">
						<option value=""><?php esc_html_e( 'All', 'qureshi' ); ?></option>
						<?php foreach ( $qp_terms as $qp_option ) : ?>
							<option value="<?php echo esc_attr( $qp_option->slug ); ?>" <?php selected( $qp_current[ $qp_key ], $qp_option->slug ); ?>><?php echo esc_html( $qp_option->name ); ?></option>
						<?php endforeach; ?>
					</select>
				</div>
			<?php endforeach; ?>

			<fieldset class="qp-field qp-field--price">
				<legend><?php echo esc_html( sprintf( /* translators: %s: currency symbol */ __( 'Price (%s)', 'qureshi' ), html_entity_decode( get_woocommerce_currency_symbol(), ENT_QUOTES, 'UTF-8' ) ) ); ?></legend>
				<div class="qp-field__pair">
					<label class="screen-reader-text" for="qp-f-min"><?php esc_html_e( 'Minimum price', 'qureshi' ); ?></label>
					<input id="qp-f-min" type="number" inputmode="numeric" min="0" step="1" name="min_price" value="<?php echo esc_attr( $qp_min ); ?>" placeholder="<?php esc_attr_e( 'Min', 'qureshi' ); ?>">
					<span aria-hidden="true">–</span>
					<label class="screen-reader-text" for="qp-f-max"><?php esc_html_e( 'Maximum price', 'qureshi' ); ?></label>
					<input id="qp-f-max" type="number" inputmode="numeric" min="0" step="1" name="max_price" value="<?php echo esc_attr( $qp_max ); ?>" placeholder="<?php esc_attr_e( 'Max', 'qureshi' ); ?>">
				</div>
			</fieldset>

			<div class="qp-field qp-field--checks">
				<label><input type="checkbox" name="qp_sale" value="1" <?php checked( (bool) qp_filter_value( 'qp_sale' ) ); ?>> <?php esc_html_e( 'On sale', 'qureshi' ); ?></label>
				<label><input type="checkbox" name="qp_featured" value="1" <?php checked( (bool) qp_filter_value( 'qp_featured' ) ); ?>> <?php esc_html_e( 'Featured', 'qureshi' ); ?></label>
			</div>

			<input type="hidden" name="orderby" value="<?php echo esc_attr( $qp_orderby ); ?>" data-qp-orderby>

			<div class="qp-filters__actions">
				<button type="submit" class="qp-btn qp-btn--dark qp-btn--block"><?php esc_html_e( 'Show perfumes', 'qureshi' ); ?></button>
				<?php if ( qp_has_active_filters() || $qp_term ) : ?>
					<a class="qp-link qp-link--plain" href="<?php echo esc_url( $qp_shop_url ); ?>"><?php esc_html_e( 'Clear all filters', 'qureshi' ); ?></a>
				<?php endif; ?>
			</div>
		</form>
	</aside>
	<button class="qp-filters__scrim" type="button" data-qp-close tabindex="-1" aria-hidden="true"></button>

	<div class="qp-shop__main">
		<div class="qp-toolbar">
			<button class="qp-btn qp-btn--outline qp-btn--sm qp-toolbar__filter" type="button" data-qp-open="filters" aria-controls="qp-filters" aria-expanded="false">
				<?php echo qp_icon( 'filter', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<span><?php esc_html_e( 'Filter', 'qureshi' ); ?></span>
			</button>
			<div class="qp-toolbar__count"><?php woocommerce_result_count(); ?></div>
			<div class="qp-toolbar__sort">
				<label class="screen-reader-text" for="qp-sort"><?php esc_html_e( 'Sort by', 'qureshi' ); ?></label>
				<select id="qp-sort" data-qp-sort>
					<?php foreach ( $qp_sorts as $qp_value => $qp_label ) : ?>
						<option value="<?php echo esc_attr( $qp_value ); ?>" <?php selected( $qp_orderby, $qp_value ); ?>><?php echo esc_html( $qp_label ); ?></option>
					<?php endforeach; ?>
				</select>
			</div>
		</div>

		<?php
		if ( woocommerce_product_loop() ) {
			do_action( 'woocommerce_before_shop_loop' );
			woocommerce_product_loop_start();
			if ( wc_get_loop_prop( 'total' ) ) {
				while ( have_posts() ) {
					the_post();
					do_action( 'woocommerce_shop_loop' );
					wc_get_template_part( 'content', 'product' );
				}
			}
			woocommerce_product_loop_end();
			do_action( 'woocommerce_after_shop_loop' );
		} else {
			?>
			<div class="qp-empty">
				<h2><?php esc_html_e( 'No perfumes match these filters', 'qureshi' ); ?></h2>
				<p><?php esc_html_e( 'Try removing a filter, or ask us on WhatsApp and we will help you find it.', 'qureshi' ); ?></p>
				<a class="qp-btn qp-btn--dark" href="<?php echo esc_url( $qp_shop_url ); ?>"><?php esc_html_e( 'View all perfumes', 'qureshi' ); ?></a>
			</div>
			<?php
		}
		?>
	</div>
</div>

<?php
do_action( 'woocommerce_after_main_content' );
get_footer( 'shop' );
