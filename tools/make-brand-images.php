<?php
/**
 * Builds the theme's brand images from the logo file (gold letters on a
 * near-black background):
 *
 *   assets/img/brand/logo.png       gold logo on a transparent background
 *   assets/img/brand/icon-512.png   "Q" mark on black (site icon, PWA)
 *   assets/img/brand/icon-180.png   Apple touch icon
 *   assets/img/brand/icon-32.png    browser tab icon
 *   assets/img/brand/share.jpg      1200 x 630 default link preview image
 *   screenshot.png                  theme preview in Appearance → Themes
 *
 * Usage: php tools/make-brand-images.php path/to/logo.(webp|png|jpg)
 * Needs PHP with GD. Run again whenever the client supplies a better logo file.
 *
 * @package Quraishi
 */

if ( PHP_SAPI !== 'cli' ) {
	exit;
}

$src_path = $argv[1] ?? '';
if ( ! is_file( $src_path ) ) {
	fwrite( STDERR, "Give the logo file: php tools/make-brand-images.php logo.webp\n" );
	exit( 1 );
}

$out = dirname( __DIR__ ) . '/theme/quraishi-perfumes/assets/img/brand';
if ( ! is_dir( $out ) ) {
	mkdir( $out, 0755, true );
}

$data = file_get_contents( $src_path );
$src  = imagecreatefromstring( $data );
if ( ! $src ) {
	fwrite( STDERR, "Could not read the image.\n" );
	exit( 1 );
}
imagepalettetotruecolor( $src );
$w = imagesx( $src );
$h = imagesy( $src );

// Background colour: the median of the four corners.
$corners = array();
foreach ( array( array( 4, 4 ), array( $w - 5, 4 ), array( 4, $h - 5 ), array( $w - 5, $h - 5 ) ) as $p ) {
	$c         = imagecolorat( $src, $p[0], $p[1] );
	$corners[] = array( ( $c >> 16 ) & 255, ( $c >> 8 ) & 255, $c & 255 );
}
$bg = array();
for ( $i = 0; $i < 3; $i++ ) {
	$vals = array_column( $corners, $i );
	sort( $vals );
	$bg[ $i ] = ( $vals[1] + $vals[2] ) / 2;
}

// Cut the letters out: opacity from how far each pixel is from the
// background (red channel carries the gold), then remove the background
// tint from edge pixels so they blend cleanly on any colour.
$lo    = $bg[0] + 18;
$hi    = 175;
$alpha = imagecreatetruecolor( $w, $h );
imagealphablending( $alpha, false );
imagesavealpha( $alpha, true );
$opaque = array();
$min_x  = $w;
$min_y  = $h;
$max_x  = 0;
$max_y  = 0;
for ( $y = 0; $y < $h; $y++ ) {
	for ( $x = 0; $x < $w; $x++ ) {
		$c = imagecolorat( $src, $x, $y );
		$r = ( $c >> 16 ) & 255;
		$g = ( $c >> 8 ) & 255;
		$b = $c & 255;
		$a = max( 0, min( 1, ( $r - $lo ) / ( $hi - $lo ) ) );
		if ( $a <= 0 ) {
			imagesetpixel( $alpha, $x, $y, imagecolorallocatealpha( $alpha, 0, 0, 0, 127 ) );
			continue;
		}
		$rgb = array();
		foreach ( array( $r, $g, $b ) as $i => $v ) {
			$rgb[ $i ] = (int) max( 0, min( 255, round( $bg[ $i ] + ( $v - $bg[ $i ] ) / $a ) ) );
		}
		imagesetpixel( $alpha, $x, $y, imagecolorallocatealpha( $alpha, $rgb[0], $rgb[1], $rgb[2], (int) round( 127 * ( 1 - $a ) ) ) );
		if ( $a > 0.5 ) {
			$opaque[ $y * $w + $x ] = true;
			$min_x                  = min( $min_x, $x );
			$min_y                  = min( $min_y, $y );
			$max_x                  = max( $max_x, $x );
			$max_y                  = max( $max_y, $y );
		}
	}
}

/**
 * Copy a region of a transparent image, scaled, into a new transparent image.
 */
function qp_crop_scale( $img, $x, $y, $cw, $ch, $tw, $th ) {
	$dst = imagecreatetruecolor( $tw, $th );
	imagealphablending( $dst, false );
	imagesavealpha( $dst, true );
	imagefill( $dst, 0, 0, imagecolorallocatealpha( $dst, 0, 0, 0, 127 ) );
	imagecopyresampled( $dst, $img, 0, 0, $x, $y, $tw, $th, $cw, $ch );
	return $dst;
}

// 1. Full logo, trimmed with a small margin.
$pad = (int) round( ( $max_y - $min_y ) * 0.04 );
$lx  = max( 0, $min_x - $pad );
$ly  = max( 0, $min_y - $pad );
$lw  = min( $w, $max_x + $pad + 1 ) - $lx;
$lh  = min( $h, $max_y + $pad + 1 ) - $ly;
$tw  = 900;
$th  = (int) round( $lh * $tw / $lw );
imagepng( qp_crop_scale( $alpha, $lx, $ly, $lw, $lh, $tw, $th ), "$out/logo.png", 9 );
printf( "logo.png %dx%d (ratio %.3f)\n", $tw, $th, $tw / $th );

// 2. The "Q" mark: the connected shape that starts at the leftmost letter.
$seed = null;
for ( $x = $min_x; $x <= $max_x && ! $seed; $x++ ) {
	for ( $y = $min_y; $y <= $max_y; $y++ ) {
		if ( isset( $opaque[ $y * $w + $x ] ) ) {
			$seed = array( $x, $y );
			break;
		}
	}
}
$seen  = array();
$stack = array( $seed );
$qx0   = $w;
$qy0   = $h;
$qx1   = 0;
$qy1   = 0;
while ( $stack ) {
	list( $x, $y ) = array_pop( $stack );
	$k             = $y * $w + $x;
	if ( isset( $seen[ $k ] ) || ! isset( $opaque[ $k ] ) ) {
		continue;
	}
	$seen[ $k ] = true;
	$qx0        = min( $qx0, $x );
	$qy0        = min( $qy0, $y );
	$qx1        = max( $qx1, $x );
	$qy1        = max( $qy1, $y );
	foreach ( array( array( 1, 0 ), array( -1, 0 ), array( 0, 1 ), array( 0, -1 ) ) as $d ) {
		$nx = $x + $d[0];
		$ny = $y + $d[1];
		if ( $nx >= 0 && $ny >= 0 && $nx < $w && $ny < $h ) {
			$stack[] = array( $nx, $ny );
		}
	}
}
// Keep only the Q's own pixels (other letters inside its box are cleared).
$qw   = $qx1 - $qx0 + 1;
$qh   = $qy1 - $qy0 + 1;
$mark = imagecreatetruecolor( $qw, $qh );
imagealphablending( $mark, false );
imagesavealpha( $mark, true );
imagefill( $mark, 0, 0, imagecolorallocatealpha( $mark, 0, 0, 0, 127 ) );
for ( $y = $qy0; $y <= $qy1; $y++ ) {
	for ( $x = $qx0; $x <= $qx1; $x++ ) {
		$near = false;
		for ( $dy = -2; $dy <= 2 && ! $near; $dy++ ) {
			for ( $dx = -2; $dx <= 2; $dx++ ) {
				if ( isset( $seen[ ( $y + $dy ) * $w + ( $x + $dx ) ] ) ) {
					$near = true;
					break;
				}
			}
		}
		if ( $near ) {
			imagesetpixel( $mark, $x - $qx0, $y - $qy0, imagecolorat( $alpha, $x, $y ) );
		}
	}
}
printf( "Q mark %dx%d\n", $qw, $qh );

$black = array( 12, 11, 10 );
foreach ( array( 512, 180, 32 ) as $size ) {
	$icon = imagecreatetruecolor( $size, $size );
	imagefill( $icon, 0, 0, imagecolorallocate( $icon, $black[0], $black[1], $black[2] ) );
	imagealphablending( $icon, true );
	$box   = $size * ( $size <= 32 ? 0.9 : 0.72 );
	$scale = min( $box / $qw, $box / $qh );
	$dw    = (int) round( $qw * $scale );
	$dh    = (int) round( $qh * $scale );
	imagecopyresampled( $icon, $mark, (int) ( ( $size - $dw ) / 2 ), (int) ( ( $size - $dh ) / 2 ), 0, 0, $dw, $dh, $qw, $qh );
	imagepng( $icon, "$out/icon-$size.png", 9 );
	echo "icon-$size.png\n";
}

// 3. Link preview image: logo centred on black.
$share = imagecreatetruecolor( 1200, 630 );
imagefill( $share, 0, 0, imagecolorallocate( $share, $black[0], $black[1], $black[2] ) );
imagealphablending( $share, true );
$sw = 760;
$sh = (int) round( $lh * $sw / $lw );
imagecopyresampled( $share, $alpha, (int) ( ( 1200 - $sw ) / 2 ), (int) ( ( 630 - $sh ) / 2 ), $lx, $ly, $sw, $sh, $lw, $lh );
imagejpeg( $share, "$out/share.jpg", 88 );
echo "share.jpg 1200x630\n";

// 4. Theme screenshot shown under Appearance → Themes (1200 x 900).
$shot = imagecreatetruecolor( 1200, 900 );
imagefill( $shot, 0, 0, imagecolorallocate( $shot, $black[0], $black[1], $black[2] ) );
imagealphablending( $shot, true );
$sw = 860;
$sh = (int) round( $lh * $sw / $lw );
imagecopyresampled( $shot, $alpha, (int) ( ( 1200 - $sw ) / 2 ), (int) ( ( 900 - $sh ) / 2 ), $lx, $ly, $sw, $sh, $lw, $lh );
imagepng( $shot, dirname( $out, 3 ) . '/screenshot.png', 9 );
echo "screenshot.png 1200x900\n";
