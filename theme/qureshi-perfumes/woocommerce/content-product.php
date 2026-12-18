<?php
/**
 * Product card used in every product grid.
 *
 * @package Qureshi
 * @version 9.4.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

if ( ! is_a( $product, WC_Product::class ) || ! $product->is_visible() ) {
	return;
}

$qp_brand    = qp_product_brand( $product );
$qp_discount = qp_discount_percent( $product );
$qp_in_stock = $product->is_in_stock();
$qp_link     = $product->get_permalink();
$qp_name     = $product->get_name();
?>
<li <?php wc_product_class( 'qp-card', $product ); ?>>
	<a class="qp-card__media" href="<?php echo esc_url( $qp_link ); ?>" aria-label="<?php echo esc_attr( $qp_name ); ?>">
		<?php
		echo $product->get_image( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			'woocommerce_thumbnail',
			array(
				'sizes' => '(min-width: 1100px) 300px, (min-width: 700px) 33vw, 50vw',
				'alt'   => $qp_name,
			)
		);
		?>
		<span class="qp-card__badges">
			<?php if ( ! $qp_in_stock ) : ?>
				<span class="qp-badge qp-badge--muted"><?php esc_html_e( 'Sold out', 'qureshi' ); ?></span>
			<?php elseif ( $qp_discount ) : ?>
				<span class="qp-badge qp-badge--sale">-<?php echo esc_html( $qp_discount ); ?>%</span>
			<?php endif; ?>
		</span>
	</a>

	<div class="qp-card__body">
		<?php if ( $qp_brand ) : ?>
			<p class="qp-card__brand"><?php echo esc_html( $qp_brand ); ?></p>
		<?php endif; ?>
		<h3 class="qp-card__title"><a href="<?php echo esc_url( $qp_link ); ?>"><?php echo esc_html( $qp_name ); ?></a></h3>
		<p class="qp-card__price"><?php echo wp_kses_post( $product->get_price_html() ); ?></p>
		<p class="qp-card__stock <?php echo $qp_in_stock ? 'is-in' : 'is-out'; ?>">
			<?php echo $qp_in_stock ? esc_html__( 'In stock', 'qureshi' ) : esc_html__( 'Out of stock', 'qureshi' ); ?>
		</p>

		<div class="qp-card__actions">
			<a class="qp-btn qp-btn--outline qp-btn--sm" href="<?php echo esc_url( $qp_link ); ?>"><?php esc_html_e( 'View details', 'qureshi' ); ?></a>
			<?php if ( $qp_in_stock && $product->is_type( 'simple' ) && $product->is_purchasable() ) : ?>
				<a href="<?php echo esc_url( $product->add_to_cart_url() ); ?>"
					class="qp-card__add add_to_cart_button ajax_add_to_cart"
					data-product_id="<?php echo esc_attr( $product->get_id() ); ?>"
					data-quantity="1"
					rel="nofollow"
					aria-label="<?php /* translators: %s: product name */ echo esc_attr( sprintf( __( 'Add %s to cart', 'qureshi' ), $qp_name ) ); ?>">
					<?php echo qp_icon( 'bag', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
			<?php endif; ?>
		</div>
		<a class="qp-btn qp-btn--wa qp-btn--sm qp-btn--block" href="<?php echo esc_attr( qp_wa_url( qp_product_wa_message( $product ) ) ); ?>" target="_blank" rel="noopener nofollow">
			<?php echo qp_icon( 'whatsapp', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<span><?php esc_html_e( 'Order via WhatsApp', 'qureshi' ); ?></span>
		</a>
	</div>
</li>
