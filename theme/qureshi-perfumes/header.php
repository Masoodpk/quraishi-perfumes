<?php
/**
 * Site header.
 *
 * @package Qureshi
 */

defined( 'ABSPATH' ) || exit;

$qp_announce     = qp_mod( 'announce_text' );
$qp_announce_url = qp_mod( 'announce_url' );
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0c0b0a">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="qp-skip" href="#main"><?php esc_html_e( 'Skip to content', 'qureshi' ); ?></a>

<?php if ( $qp_announce ) : ?>
<div class="qp-announce">
	<?php if ( $qp_announce_url ) : ?>
		<a href="<?php echo esc_url( $qp_announce_url ); ?>"><?php echo esc_html( $qp_announce ); ?></a>
	<?php else : ?>
		<span><?php echo esc_html( $qp_announce ); ?></span>
	<?php endif; ?>
</div>
<?php endif; ?>

<header class="qp-header" data-qp-header>
	<div class="qp-container qp-header__bar">
		<button class="qp-iconbtn qp-header__menu" type="button" data-qp-open="nav" aria-controls="qp-drawer" aria-expanded="false" aria-label="<?php esc_attr_e( 'Open menu', 'qureshi' ); ?>">
			<?php echo qp_icon( 'menu', 24 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</button>

		<div class="qp-logo">
			<?php if ( has_custom_logo() ) : ?>
				<?php the_custom_logo(); ?>
			<?php else : ?>
				<a href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home" class="qp-logo__text">
					<span class="qp-logo__name"><?php echo esc_html( get_bloginfo( 'name' ) ); ?></span>
				</a>
			<?php endif; ?>
		</div>

		<nav class="qp-nav" aria-label="<?php esc_attr_e( 'Main menu', 'qureshi' ); ?>">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'qp-menu',
					'depth'          => 2,
					'fallback_cb'    => 'qp_fallback_menu',
				)
			);
			?>
		</nav>

		<div class="qp-header__tools">
			<button class="qp-iconbtn" type="button" data-qp-open="search" aria-controls="qp-search" aria-expanded="false" aria-label="<?php esc_attr_e( 'Search perfumes', 'qureshi' ); ?>">
				<?php echo qp_icon( 'search', 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</button>
			<?php if ( qp_has_woocommerce() ) : ?>
			<a class="qp-iconbtn qp-header__cart" href="<?php echo esc_url( wc_get_cart_url() ); ?>" aria-label="<?php esc_attr_e( 'View cart', 'qureshi' ); ?>">
				<?php echo qp_icon( 'bag', 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php echo qp_cart_count_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</a>
			<?php endif; ?>
		</div>
	</div>

	<div class="qp-search" id="qp-search" hidden>
		<div class="qp-container">
			<form role="search" method="get" action="<?php echo esc_url( qp_shop_url() ); ?>" class="qp-search__form">
				<label class="screen-reader-text" for="qp-search-input"><?php esc_html_e( 'Search perfumes', 'qureshi' ); ?></label>
				<?php echo qp_icon( 'search', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<input id="qp-search-input" type="search" name="s" placeholder="<?php esc_attr_e( 'Search perfumes, brands, notes…', 'qureshi' ); ?>" value="<?php echo esc_attr( get_search_query() ); ?>">
				<input type="hidden" name="post_type" value="product">
				<button type="submit" class="qp-btn qp-btn--dark qp-btn--sm"><?php esc_html_e( 'Search', 'qureshi' ); ?></button>
			</form>
		</div>
	</div>
</header>

<div class="qp-drawer" id="qp-drawer" hidden>
	<div class="qp-drawer__panel" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Menu', 'qureshi' ); ?>">
		<div class="qp-drawer__top">
			<span class="qp-logo__name"><?php echo esc_html( get_bloginfo( 'name' ) ); ?></span>
			<button class="qp-iconbtn" type="button" data-qp-close aria-label="<?php esc_attr_e( 'Close menu', 'qureshi' ); ?>">
				<?php echo qp_icon( 'close', 24 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</button>
		</div>
		<nav aria-label="<?php esc_attr_e( 'Mobile menu', 'qureshi' ); ?>">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'qp-drawer__menu',
					'depth'          => 2,
					'fallback_cb'    => 'qp_fallback_menu',
				)
			);
			?>
		</nav>
		<div class="qp-drawer__foot">
			<a class="qp-btn qp-btn--wa qp-btn--block" href="<?php echo esc_attr( qp_wa_url( (string) qp_mod( 'wa_general' ) ) ); ?>" target="_blank" rel="noopener">
				<?php echo qp_icon( 'whatsapp', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<span><?php esc_html_e( 'Chat on WhatsApp', 'qureshi' ); ?></span>
			</a>
			<?php qp_social_links(); ?>
		</div>
	</div>
	<button class="qp-drawer__scrim" type="button" data-qp-close tabindex="-1" aria-hidden="true"></button>
</div>
