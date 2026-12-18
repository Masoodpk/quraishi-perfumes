<?php
/**
 * LOCAL TESTING ONLY. Router for PHP's built-in web server so it behaves
 * like real hosting (Apache / LiteSpeed):
 *
 *  - /wp-admin  redirects to  /wp-admin/  (without this, dashboard links
 *    such as "Add new product" point to the wrong address and show 404)
 *  - real files are served as they are
 *  - everything else goes to WordPress (pretty links like /shop/)
 *
 * Usage: php -S localhost:8765 -t local/wordpress tools/local-router.php
 */

$qp_docroot = dirname( __DIR__ ) . '/local/wordpress';
$qp_path    = rawurldecode( (string) parse_url( $_SERVER['REQUEST_URI'], PHP_URL_PATH ) );
$qp_target  = $qp_docroot . $qp_path;

// Never serve anything outside the WordPress folder.
if ( false !== strpos( $qp_path, '..' ) ) {
	http_response_code( 400 );
	exit;
}

if ( is_dir( $qp_target ) ) {
	if ( '/' !== substr( $qp_path, -1 ) ) {
		$qp_query = (string) parse_url( $_SERVER['REQUEST_URI'], PHP_URL_QUERY );
		header( 'Location: ' . $qp_path . '/' . ( '' !== $qp_query ? '?' . $qp_query : '' ), true, 301 );
		exit;
	}
	if ( is_file( $qp_target . 'index.php' ) ) {
		return false;
	}
} elseif ( is_file( $qp_target ) ) {
	return false;
}

// Not a real file or folder: let WordPress handle it.
$_SERVER['SCRIPT_NAME']     = '/index.php';
$_SERVER['SCRIPT_FILENAME'] = $qp_docroot . '/index.php';
$_SERVER['PHP_SELF']        = '/index.php';
chdir( $qp_docroot );
unset( $qp_path, $qp_target, $qp_query );
require $qp_docroot . '/index.php';
