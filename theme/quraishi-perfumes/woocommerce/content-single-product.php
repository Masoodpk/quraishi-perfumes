<?php
/**
 * Single perfume page.
 *
 * @package Quraishi
 * @version 3.6.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

do_action( 'woocommerce_before_single_product' );

if ( post_password_required() ) {
	echo get_the_password_form(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}

$qp_brand    = qp_product_brand( $product );
$qp_facts    = qp_product_facts( $product );
$qp_notes    = qp_product_notes( $product );
$qp_discount = qp_discount_percent( $product );
$qp_shipping = qp_mod( 'shipping_note' );
$qp_trust    = qp_trust_points();

// Product structured data for search engines (this layout does not use the
// default summary hook that normally triggers it).
if ( isset( WC()->structured_data ) ) {
	WC()->structured_data->generate_product_data( $product );
}
?>
<div id="product-<?php the_ID(); ?>" <?php wc_product_class( 'qp-product', $product ); ?>>

	<?php woocommerce_breadcrumb(); ?>

	<div class="qp-product__grid">
		<div class="qp-product__gallery">
			<?php if ( $qp_discount && $product->is_in_stock() ) : ?>
				<span class="qp-badge qp-badge--sale qp-product__badge">-<?php echo esc_html( $qp_discount ); ?>%</span>
			<?php endif; ?>
			<?php woocommerce_show_product_images(); ?>
		</div>

		<div class="qp-product__summary">
			<?php if ( $qp_brand ) : ?>
				<p class="qp-eyebrow"><?php echo esc_html( $qp_brand ); ?></p>
			<?php endif; ?>
			<h1 class="qp-product__title"><?php the_title(); ?></h1>

			<div class="qp-product__price"><?php woocommerce_template_single_price(); ?></div>

			<p class="qp-product__stock <?php echo $product->is_in_stock() ? 'is-in' : 'is-out'; ?>">
				<?php
				if ( ! $product->is_in_stock() ) {
					esc_html_e( 'Out of stock', 'quraishi' );
				} elseif ( $product->managing_stock() && $product->get_stock_quantity() > 0 && $product->get_stock_quantity() <= 5 ) {
					/* translators: %d: units left */
					echo esc_html( sprintf( __( 'Only %d left in stock', 'quraishi' ), $product->get_stock_quantity() ) );
				} else {
					esc_html_e( 'In stock', 'quraishi' );
				}
				?>
			</p>

			<div class="qp-buy">
				<?php woocommerce_template_single_add_to_cart(); ?>
				<?php qp_single_wa_button( $product, 'qp-btn--block' ); ?>
				<?php if ( $qp_trust ) : ?>
					<ul class="qp-trust">
						<?php foreach ( $qp_trust as $qp_point ) : ?>
							<li><?php echo qp_icon( 'check', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php echo esc_html( $qp_point ); ?></span></li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
				<p class="qp-buy__help">
					<?php
					if ( qp_online_checkout() ) {
						esc_html_e( 'Order on WhatsApp, or add to cart and pay online at checkout.', 'quraishi' );
					} else {
						esc_html_e( 'WhatsApp opens with your order written out. Send the message to place it. No account or online payment needed.', 'quraishi' );
					}
					?>
				</p>
				<a class="qp-share" href="<?php echo esc_attr( 'https://wa.me/?text=' . rawurlencode( wp_strip_all_tags( $product->get_name() ) . ' ' . $product->get_permalink() ) ); ?>" target="_blank" rel="noopener" data-qp-share data-title="<?php echo esc_attr( wp_strip_all_tags( $product->get_name() ) ); ?>" data-url="<?php echo esc_url( $product->get_permalink() ); ?>">
					<?php echo qp_icon( 'share', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<span><?php esc_html_e( 'Share this perfume', 'quraishi' ); ?></span>
				</a>
			</div>

			<?php if ( $product->get_short_description() ) : ?>
				<div class="qp-product__excerpt"><?php echo wp_kses_post( wpautop( $product->get_short_description() ) ); ?></div>
			<?php endif; ?>

			<?php if ( $qp_facts ) : ?>
				<dl class="qp-facts">
					<?php foreach ( $qp_facts as $qp_label => $qp_value ) : ?>
						<div>
							<dt><?php echo esc_html( $qp_label ); ?></dt>
							<dd><?php echo esc_html( $qp_value ); ?></dd>
						</div>
					<?php endforeach; ?>
				</dl>
			<?php endif; ?>

			<?php if ( $qp_shipping ) : ?>
				<p class="qp-product__ship"><?php echo nl2br( esc_html( $qp_shipping ) ); ?></p>
			<?php endif; ?>
		</div>
	</div>

	<?php if ( $qp_notes ) : ?>
		<section class="qp-notes" aria-labelledby="qp-notes-title">
			<h2 id="qp-notes-title" class="qp-display"><?php esc_html_e( 'Fragrance notes', 'quraishi' ); ?></h2>
			<ol class="qp-notes__list">
				<?php foreach ( $qp_notes as $qp_label => $qp_value ) : ?>
					<li>
						<h3><?php echo esc_html( $qp_label ); ?></h3>
						<p><?php echo esc_html( $qp_value ); ?></p>
					</li>
				<?php endforeach; ?>
			</ol>
		</section>
	<?php endif; ?>

	<?php if ( trim( (string) $product->get_description() ) ) : ?>
		<section class="qp-desc" aria-labelledby="qp-desc-title">
			<h2 id="qp-desc-title" class="qp-display"><?php esc_html_e( 'About this fragrance', 'quraishi' ); ?></h2>
			<div class="qp-prose"><?php the_content(); ?></div>
		</section>
	<?php endif; ?>

	<?php
	// Related products (same category), then recommended fragrances.
	$qp_related_ids = wc_get_related_products( $product->get_id(), 4, $product->get_upsell_ids() );
	$qp_related     = array_filter( array_map( 'wc_get_product', $qp_related_ids ), 'wc_products_array_filter_visible' );
	$qp_recommended = qp_recommended_products( $product, $qp_related_ids );

	foreach (
		array(
			array( __( 'You may also like', 'quraishi' ), __( 'Related perfumes', 'quraishi' ), $qp_related ),
			array( __( 'Chosen for you', 'quraishi' ), __( 'Recommended fragrances', 'quraishi' ), $qp_recommended ),
		) as $qp_block
	) :
		if ( ! $qp_block[2] ) {
			continue;
		}
		?>
		<section class="qp-related">
			<?php qp_section_head( $qp_block[0], $qp_block[1] ); ?>
			<ul class="products qp-rail">
				<?php
				foreach ( $qp_block[2] as $qp_item ) {
					$GLOBALS['post'] = get_post( $qp_item->get_id() ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
					setup_postdata( $GLOBALS['post'] );
					wc_get_template_part( 'content', 'product' );
				}
				wp_reset_postdata();
				?>
			</ul>
		</section>
	<?php endforeach; ?>
</div>

<!-- Sticky order bar (phones) -->
<div class="qp-sticky" data-qp-sticky>
	<div class="qp-sticky__info">
		<span class="qp-sticky__name"><?php the_title(); ?></span>
		<span class="qp-sticky__price"><?php echo wp_kses_post( $product->get_price_html() ); ?></span>
	</div>
	<?php qp_single_wa_button( $product, 'qp-btn--sm' ); ?>
</div>

<?php do_action( 'woocommerce_after_single_product' ); ?>
