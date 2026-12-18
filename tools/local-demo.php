<?php
/**
 * LOCAL TESTING ONLY. Adds placeholder demo perfumes with generated images
 * so the design can be checked. These are NOT real products and must never
 * be used on the live site. Demo products carry the tag "demo".
 *
 * Usage:  php tools/local-demo.php          add demo data
 *         php tools/local-demo.php remove   delete demo data
 */

if ( 'cli' !== PHP_SAPI ) {
	exit( 1 );
}

$qp_root = dirname( __DIR__ );
$qp_url  = getenv( 'QP_LOCAL_URL' ) ? getenv( 'QP_LOCAL_URL' ) : 'http://localhost:8765';

$_SERVER['HTTP_HOST']   = parse_url( $qp_url, PHP_URL_HOST ) . ':' . parse_url( $qp_url, PHP_URL_PORT );
$_SERVER['REQUEST_URI'] = '/wp-admin/';
define( 'WP_ADMIN', true );
require $qp_root . '/local/wordpress/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/admin.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
wp_set_current_user( 1 );

if ( isset( $argv[1] ) && 'remove' === $argv[1] ) {
	$ids = get_posts(
		array(
			'post_type'   => array( 'product', 'attachment' ),
			'post_status' => 'any',
			'numberposts' => -1,
			'fields'      => 'ids',
			'meta_key'    => '_qp_demo',
		)
	);
	foreach ( $ids as $id ) {
		$product = wc_get_product( $id );
		if ( $product ) {
			$product->delete( true );
		} else {
			wp_delete_attachment( $id, true );
		}
	}
	echo count( $ids ) . " demo items removed.\n";
	exit;
}

/**
 * Draw a simple bottle picture.
 */
function qp_demo_image( $name, $bg, $glass, $juice, $cap, $shape = 0, $w = 1000, $h = 1250 ) {
	$im = imagecreatetruecolor( $w, $h );
	imageantialias( $im, true );
	$hex = function ( $c ) use ( $im ) {
		return imagecolorallocate( $im, hexdec( substr( $c, 0, 2 ) ), hexdec( substr( $c, 2, 2 ) ), hexdec( substr( $c, 4, 2 ) ) );
	};
	// Background gradient.
	$top = array( hexdec( substr( $bg, 0, 2 ) ), hexdec( substr( $bg, 2, 2 ) ), hexdec( substr( $bg, 4, 2 ) ) );
	for ( $y = 0; $y < $h; $y++ ) {
		$f = 1 - 0.16 * ( $y / $h );
		imageline( $im, 0, $y, $w, $y, imagecolorallocate( $im, (int) ( $top[0] * $f ), (int) ( $top[1] * $f ), (int) ( $top[2] * $f ) ) );
	}
	// Soft floor shadow.
	$shadow = imagecolorallocatealpha( $im, 0, 0, 0, 104 );
	imagefilledellipse( $im, (int) ( $w / 2 ), (int) ( $h * 0.845 ), (int) ( $w * 0.56 ), 46, $shadow );

	$cx = $w / 2;
	$bw = array( 360, 300, 420 )[ $shape % 3 ];
	$bh = array( 520, 600, 430 )[ $shape % 3 ];
	$by = (int) ( $h * 0.84 - $bh );
	$x1 = (int) ( $cx - $bw / 2 );
	$x2 = (int) ( $cx + $bw / 2 );

	// Body, liquid, highlight.
	imagefilledrectangle( $im, $x1, $by, $x2, $by + $bh, $hex( $glass ) );
	imagefilledrectangle( $im, $x1 + 22, $by + 70, $x2 - 22, $by + $bh - 22, $hex( $juice ) );
	imagefilledrectangle( $im, $x1 + 14, $by + 20, $x1 + 30, $by + $bh - 30, imagecolorallocatealpha( $im, 255, 255, 255, 104 ) );
	// Collar and cap.
	imagefilledrectangle( $im, (int) ( $cx - 52 ), $by - 34, (int) ( $cx + 52 ), $by, $hex( $cap ) );
	$cw = array( 150, 120, 180 )[ $shape % 3 ];
	imagefilledrectangle( $im, (int) ( $cx - $cw / 2 ), $by - 34 - 130, (int) ( $cx + $cw / 2 ), $by - 34, $hex( $cap ) );
	imagefilledrectangle( $im, (int) ( $cx - $cw / 2 + 14 ), $by - 34 - 130, (int) ( $cx - $cw / 2 + 30 ), $by - 34, imagecolorallocatealpha( $im, 255, 255, 255, 88 ) );
	// Label.
	$lw = (int) ( $bw * 0.56 );
	$ly = (int) ( $by + $bh * 0.42 );
	imagefilledrectangle( $im, (int) ( $cx - $lw / 2 ), $ly, (int) ( $cx + $lw / 2 ), $ly + 150, $hex( '0c0b0a' ) );
	imagerectangle( $im, (int) ( $cx - $lw / 2 + 8 ), $ly + 8, (int) ( $cx + $lw / 2 - 8 ), $ly + 142, $hex( 'c9a96a' ) );
	imagefilledrectangle( $im, (int) ( $cx - 34 ), $ly + 62, (int) ( $cx + 34 ), $ly + 64, $hex( 'c9a96a' ) );
	imagefilledrectangle( $im, (int) ( $cx - 20 ), $ly + 84, (int) ( $cx + 20 ), $ly + 85, $hex( 'c9a96a' ) );

	$upload = wp_upload_dir();
	$file   = trailingslashit( $upload['path'] ) . sanitize_title( $name ) . '-' . wp_rand( 100, 999 ) . '.jpg';
	imagejpeg( $im, $file, 86 );
	imagedestroy( $im );

	$id = wp_insert_attachment(
		array(
			'post_mime_type' => 'image/jpeg',
			'post_title'     => $name,
			'post_status'    => 'inherit',
		),
		$file
	);
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $file ) );
	update_post_meta( $id, '_qp_demo', 1 );
	update_post_meta( $id, '_wp_attachment_image_alt', $name );
	return $id;
}

$looks = array(
	'dark'  => array( '1a1815', '2b2620', 'b48a45', 'c9a96a' ),
	'ivory' => array( 'e9e0cf', 'f6f1e6', 'd9b877', '2a2826' ),
	'rose'  => array( 'ead9cf', 'f7ede8', 'd79a8a', 'c9a96a' ),
	'sand'  => array( 'd9ccb4', 'efe6d3', 'a8773a', '0c0b0a' ),
	'green' => array( 'd5d6c4', 'eceddc', '8a9a63', '2a2826' ),
);

// name, look, shape, categories, brand, gender, family, concentration, price, sale, size(s), notes, stock, featured.
$demo = array(
	array( 'Demo Oud Royale', 'dark', 0, array( 'oud-collection', 'arabic-perfumes', 'best-sellers' ), 'Demo House', 'Unisex', 'Oud', 'Parfum', 2499, '', array( '50ml' => 2499, '100ml' => 3999 ), array( 'Saffron, Bergamot', 'Rose, Oud', 'Amber, Musk' ), 12, true ),
	array( 'Demo Amber Noir', 'dark', 1, array( 'mens-perfumes', 'luxury-collection', 'best-sellers' ), 'Demo House', 'Men', 'Woody', 'Eau de Parfum', 1899, 1499, '100ml', array( 'Black pepper, Cardamom', 'Cedar, Leather', 'Amber, Vetiver' ), 8, true ),
	array( 'Demo Rose Elixir', 'rose', 1, array( 'womens-perfumes', 'new-arrivals' ), 'Demo Atelier', 'Women', 'Floral', 'Eau de Parfum', 1699, '', '50ml', array( 'Pink pepper, Lychee', 'Damask rose, Peony', 'White musk, Vanilla' ), 15, true ),
	array( 'Demo Musk Blanc', 'ivory', 2, array( 'unisex-perfumes', 'attars', 'new-arrivals' ), 'Demo Atelier', 'Unisex', 'Musk', 'Attar', 799, '', array( '6ml' => 799, '12ml' => 1399 ), array( 'Aldehydes', 'White musk, Iris', 'Sandalwood' ), 20, false ),
	array( 'Demo Citrus Vert', 'green', 1, array( 'mens-perfumes', 'new-arrivals' ), 'Demo House', 'Men', 'Citrus', 'Eau de Toilette', 1299, 999, '100ml', array( 'Lime, Mint', 'Green tea, Neroli', 'Cedar' ), 3, false ),
	array( 'Demo Sandal Heritage', 'sand', 2, array( 'arabic-perfumes', 'attars', 'best-sellers' ), 'Demo House', 'Unisex', 'Woody', 'Attar', 1199, '', '12ml', array( 'Cardamom', 'Sandalwood, Rose', 'Amber' ), 9, false ),
	array( 'Demo Velvet Jasmine', 'rose', 0, array( 'womens-perfumes', 'luxury-collection' ), 'Demo Atelier', 'Women', 'Floral', 'Parfum', 2899, '', '50ml', array( 'Mandarin', 'Jasmine sambac, Tuberose', 'Sandalwood, Tonka' ), 0, false ),
	array( 'Demo Midnight Oud', 'dark', 2, array( 'oud-collection', 'mens-perfumes' ), 'Demo House', 'Men', 'Oud', 'Eau de Parfum', 2199, '', '100ml', array( 'Saffron, Nutmeg', 'Oud, Patchouli', 'Leather, Musk' ), 6, false ),
	array( 'Demo Ivory Bloom', 'ivory', 0, array( 'womens-perfumes', 'best-sellers' ), 'Demo Atelier', 'Women', 'Fresh', 'Eau de Toilette', 1399, '', '50ml', array( 'Pear, Bergamot', 'Freesia, Orange blossom', 'Cedar, Musk' ), 14, false ),
	array( 'Demo Desert Spice', 'sand', 1, array( 'unisex-perfumes', 'arabic-perfumes' ), 'Demo House', 'Unisex', 'Spicy', 'Eau de Parfum', 1799, '', '100ml', array( 'Cinnamon, Saffron', 'Incense, Rose', 'Oud, Amber' ), 11, false ),
	array( 'Demo Discovery Gift Set', 'ivory', 2, array( 'gift-sets', 'unisex-perfumes' ), 'Demo House', 'Unisex', 'Oriental', 'Eau de Parfum', 3499, 2999, '', array(), 5, true ),
	array( 'Demo Aqua Breeze', 'green', 0, array( 'unisex-perfumes', 'new-arrivals' ), 'Demo Atelier', 'Unisex', 'Aquatic', 'Eau de Cologne', 899, '', '100ml', array( 'Sea salt, Lemon', 'Lavender', 'Driftwood' ), 18, false ),
);

$tax_term_ids = function ( $taxonomy, $names ) {
	$ids = array();
	foreach ( (array) $names as $name ) {
		$term = term_exists( $name, $taxonomy );
		if ( ! $term ) {
			$term = wp_insert_term( $name, $taxonomy );
		}
		if ( ! is_wp_error( $term ) ) {
			$ids[] = (int) $term['term_id'];
		}
	}
	return $ids;
};

$attr = function ( $slug, $values, $variation = false ) use ( $tax_term_ids ) {
	$a = new WC_Product_Attribute();
	$a->set_id( wc_attribute_taxonomy_id_by_name( $slug ) );
	$a->set_name( 'pa_' . $slug );
	$a->set_options( $tax_term_ids( 'pa_' . $slug, $values ) );
	$a->set_visible( true );
	$a->set_variation( $variation );
	return $a;
};

foreach ( $demo as $i => $d ) {
	list( $name, $look, $shape, $cats, $brand, $gender, $family, $conc, $price, $sale, $sizes, $notes, $stock, $featured ) = $d;

	if ( get_page_by_path( sanitize_title( $name ), OBJECT, 'product' ) ) {
		continue;
	}

	$l       = $looks[ $look ];
	$image   = qp_demo_image( $name, $l[0], $l[1], $l[2], $l[3], $shape );
	$gallery = array( qp_demo_image( $name . ' detail', $l[1], $l[0] === '1a1815' ? '3a332a' : 'ffffff', $l[2], $l[3], $shape + 1 ), qp_demo_image( $name . ' box', 'ece4d6', '0c0b0a', '2a2826', 'c9a96a', $shape + 2 ) );

	$variable = is_array( $sizes );
	$product  = $variable ? new WC_Product_Variable() : new WC_Product_Simple();

	$product->set_name( $name );
	$product->set_status( 'publish' );
	$product->set_short_description( 'Placeholder demo perfume for testing the website design. Replace with a real product.' );
	$product->set_description( "This is demo text for a test product. It shows how a fragrance description looks on the page.\n\nDescribe the character of the perfume here: how it opens, how it settles and when it is best worn." );
	$product->set_image_id( $image );
	$product->set_gallery_image_ids( $gallery );
	$product->set_featured( $featured );
	$product->set_category_ids( array_map( function ( $slug ) {
		$t = get_term_by( 'slug', $slug, 'product_cat' );
		return $t ? $t->term_id : 0;
	}, $cats ) );
	$product->set_tag_ids( $tax_term_ids( 'product_tag', array( 'demo' ) ) );

	$attributes = array(
		$attr( 'gender', array( $gender ) ),
		$attr( 'fragrance-family', array( $family ) ),
		$attr( 'concentration', array( $conc ) ),
	);
	if ( $variable ) {
		$attributes[] = $attr( 'size', array_keys( $sizes ), true );
	} elseif ( $sizes ) {
		$attributes[] = $attr( 'size', array( $sizes ) );
	}
	$product->set_attributes( $attributes );

	if ( $notes ) {
		$product->update_meta_data( 'top_notes', $notes[0] );
		$product->update_meta_data( 'middle_notes', $notes[1] );
		$product->update_meta_data( 'base_notes', $notes[2] );
	}
	$product->update_meta_data( '_qp_demo', 1 );

	if ( ! $variable ) {
		$product->set_regular_price( $price );
		if ( $sale ) {
			$product->set_sale_price( $sale );
		}
		$product->set_manage_stock( true );
		$product->set_stock_quantity( $stock );
		$product->set_stock_status( $stock > 0 ? 'instock' : 'outofstock' );
	}

	$id = $product->save();

	if ( taxonomy_exists( 'product_brand' ) ) {
		wp_set_object_terms( $id, $tax_term_ids( 'product_brand', array( $brand ) ), 'product_brand' );
	}

	if ( $variable ) {
		foreach ( $sizes as $size => $size_price ) {
			$term      = get_term_by( 'name', $size, 'pa_size' );
			$variation = new WC_Product_Variation();
			$variation->set_parent_id( $id );
			$variation->set_attributes( array( 'pa_size' => $term->slug ) );
			$variation->set_regular_price( $size_price );
			$variation->set_manage_stock( true );
			$variation->set_stock_quantity( $stock );
			$variation->update_meta_data( '_qp_demo', 1 );
			$variation->save();
		}
		WC_Product_Variable::sync( $id );
	}
	echo "Added: $name\n";
}

// Demo WhatsApp number so links can be checked (a non-existent test number).
if ( '' === qp_wa_number() ) {
	set_theme_mod( 'qp_wa_number', '919999999999' );
}
wc_update_product_lookup_tables();
delete_transient( 'wc_products_onsale' );
echo "Done.\n";
