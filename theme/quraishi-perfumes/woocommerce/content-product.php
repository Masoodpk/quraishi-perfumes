<?php
/**
 * Product card used in every product grid.
 *
 * @package Quraishi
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
	<a class="qp-card__media" href="<?php echo esc_url( $qp_link ); ?>" tabindex="-1" aria-hidden="true">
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
				<span class="qp-badge qp-badge--muted"><?php esc_html_e( 'Sold out', 'quraishi' ); ?></span>
			<?php elseif ( $qp_discount ) : ?>
				<span class="qp-badge qp-badge--sale">-<?php echo esc_html( $qp_discount ); ?>%</span>
			<?php endif; ?>
		</span>
	</a>

	<div class="qp-card__body">
		<?php if ( $qp_brand ) : ?>
			<p class="qp-card__brand"><?php echo esc_html( $qp_brand ); ?></p>
		<?php endif; ?>
		<h3 class="qp-card__title"><a class="qp-card__link" href="<?php echo esc_url( $qp_link ); ?>"><?php echo esc_html( $qp_name ); ?></a></h3>
		<div class="qp-card__foot">
			<p class="qp-card__price"><?php echo wp_kses_post( $product->get_price_html() ); ?></p>
			<?php if ( $qp_in_stock && $product->is_type( 'simple' ) && $product->is_purchasable() ) : ?>
				<a href="<?php echo esc_url( $product->add_to_cart_url() ); ?>"
					class="qp-card__add add_to_cart_button ajax_add_to_cart"
					data-product_id="<?php echo esc_attr( $product->get_id() ); ?>"
					data-quantity="1"
					rel="nofollow"
					aria-label="<?php /* translators: %s: product name */ echo esc_attr( sprintf( __( 'Add %s to cart', 'quraishi' ), $qp_name ) ); ?>">
					<?php echo qp_icon( 'bag', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
			<?php endif; ?>
		</div>
		<?php if ( qp_mod( 'card_wa' ) && $qp_in_stock ) : ?>
			<a class="qp-btn qp-btn--wa qp-btn--sm qp-btn--block qp-card__wa" href="<?php echo esc_attr( qp_wa_url( qp_product_wa_message( $product ) ) ); ?>" target="_blank" rel="noopener nofollow">
				<?php echo qp_icon( 'whatsapp', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<span><?php esc_html_e( 'Order via WhatsApp', 'quraishi' ); ?></span>
			</a>
		<?php endif; ?>
	</div>
</li>
