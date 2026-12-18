<?php
/**
 * LOCAL TESTING ONLY. Sets up a throwaway WordPress in ../local using SQLite
 * (no MySQL needed), activates WooCommerce and the Quraishi Perfumes theme.
 *
 * Usage:  php tools/local-install.php
 * Then:   php tools/local-demo.php        (optional demo products)
 *         php -S localhost:8765 -t local/wordpress tools/local-router.php
 *
 * Never upload the "local" or "tools" folders to the live site.
 */

if ( 'cli' !== PHP_SAPI ) {
	exit( 1 );
}

$qp_root  = dirname( __DIR__ );
$qp_wp_dir    = $qp_root . '/local/wordpress';
$qp_url   = getenv( 'QP_LOCAL_URL' ) ? getenv( 'QP_LOCAL_URL' ) : 'http://localhost:8765';
$qp_step  = isset( $argv[1] ) ? $argv[1] : 'install';

if ( ! is_dir( $qp_wp_dir ) ) {
	fwrite( STDERR, "local/wordpress not found. Download WordPress there first.\n" );
	exit( 1 );
}

if ( 'install' === $qp_step ) {
	// Theme: symlink so edits show up immediately.
	$link = $qp_wp_dir . '/wp-content/themes/quraishi-perfumes';
	if ( ! file_exists( $link ) ) {
		symlink( $qp_root . '/theme/quraishi-perfumes', $link );
	}

	// SQLite drop-in.
	$plugin = $qp_wp_dir . '/wp-content/plugins/sqlite-database-integration';
	$dropin = file_get_contents( $plugin . '/db.copy' );
	$dropin = str_replace(
		array( '{SQLITE_IMPLEMENTATION_FOLDER_PATH}', '{SQLITE_PLUGIN}' ),
		array( $plugin, 'sqlite-database-integration/load.php' ),
		$dropin
	);
	file_put_contents( $qp_wp_dir . '/wp-content/db.php', $dropin );

	// wp-config.php with random salts.
	if ( ! file_exists( $qp_wp_dir . '/wp-config.php' ) ) {
		$config = "<?php\n";
		foreach ( array( 'DB_NAME' => 'local', 'DB_USER' => '', 'DB_PASSWORD' => '', 'DB_HOST' => '', 'DB_CHARSET' => 'utf8', 'DB_COLLATE' => '' ) as $k => $v ) {
			$config .= "define( '$k', '$v' );\n";
		}
		foreach ( array( 'AUTH_KEY', 'SECURE_AUTH_KEY', 'LOGGED_IN_KEY', 'NONCE_KEY', 'AUTH_SALT', 'SECURE_AUTH_SALT', 'LOGGED_IN_SALT', 'NONCE_SALT' ) as $k ) {
			$config .= "define( '$k', '" . bin2hex( random_bytes( 32 ) ) . "' );\n";
		}
		$config .= "\$table_prefix = 'wp_';\n";
		// Follow the address the page was opened with (localhost or this Mac's
		// Wi-Fi address, for `npm run phone`); only local/private addresses count.
		$config .= <<<'PHP'
$qp_host = isset( $_SERVER['HTTP_HOST'] ) ? $_SERVER['HTTP_HOST'] : '';
$qp_ok   = preg_match( '/^(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}):8765$/', $qp_host );

PHP;
		$config .= "define( 'WP_HOME', \$qp_ok ? 'http://' . \$qp_host : '$qp_url' );\ndefine( 'WP_SITEURL', WP_HOME );\n";
		$config .= "define( 'WP_DEBUG', true );\ndefine( 'WP_DEBUG_LOG', true );\ndefine( 'WP_DEBUG_DISPLAY', false );\n";
		$config .= "define( 'DISABLE_WP_CRON', true );\ndefine( 'AUTOMATIC_UPDATER_DISABLED', true );\n";
		$config .= "if ( ! defined( 'ABSPATH' ) ) {\n\tdefine( 'ABSPATH', __DIR__ . '/' );\n}\nrequire_once ABSPATH . 'wp-settings.php';\n";
		file_put_contents( $qp_wp_dir . '/wp-config.php', $config );
	}

	$_SERVER['HTTP_HOST']   = parse_url( $qp_url, PHP_URL_HOST ) . ':' . parse_url( $qp_url, PHP_URL_PORT );
	$_SERVER['REQUEST_URI'] = '/';
	define( 'WP_INSTALLING', true );
	require $qp_wp_dir . '/wp-load.php';
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';

	if ( ! is_blog_installed() ) {
		$password = bin2hex( random_bytes( 9 ) );
		wp_install( 'Quraishi Perfumes', 'owner', 'owner@example.test', false, '', $password );
		file_put_contents( $qp_root . '/local/LOCAL-LOGIN.txt', "Local test site only\nURL: $qp_url/wp-admin/\nUser: owner\nPassword: $password\n" );
		echo "WordPress installed. Login saved in local/LOCAL-LOGIN.txt\n";
	}

	// Second pass in a fresh process: plugins and theme.
	passthru( escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( __FILE__ ) . ' configure', $code );
	exit( $code );
}

if ( 'configure' === $qp_step ) {
	$_SERVER['HTTP_HOST']   = parse_url( $qp_url, PHP_URL_HOST ) . ':' . parse_url( $qp_url, PHP_URL_PORT );
	$_SERVER['REQUEST_URI'] = '/wp-admin/';
	define( 'WP_ADMIN', true );
	require $qp_wp_dir . '/wp-load.php';
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
	require_once ABSPATH . 'wp-admin/includes/admin.php';

	wp_set_current_user( 1 );

	update_option( 'blogdescription', 'Luxury perfumes and attars' );
	update_option( 'timezone_string', 'Asia/Kolkata' );

	if ( ! is_plugin_active( 'woocommerce/woocommerce.php' ) ) {
		$result = activate_plugin( 'woocommerce/woocommerce.php' );
		if ( is_wp_error( $result ) ) {
			fwrite( STDERR, $result->get_error_message() . "\n" );
			exit( 1 );
		}
		echo "WooCommerce activated.\n";
	}
	switch_theme( 'quraishi-perfumes' );
	echo "Theme activated. Run again with 'setup' to finish.\n";

	passthru( escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( __FILE__ ) . ' setup', $code );
	exit( $code );
}

if ( 'setup' === $qp_step ) {
	$_SERVER['HTTP_HOST']   = parse_url( $qp_url, PHP_URL_HOST ) . ':' . parse_url( $qp_url, PHP_URL_PORT );
	$_SERVER['REQUEST_URI'] = '/wp-admin/';
	define( 'WP_ADMIN', true );
	require $qp_wp_dir . '/wp-load.php';
	require_once ABSPATH . 'wp-admin/includes/admin.php';

	wp_set_current_user( 1 );

	if ( class_exists( 'WC_Install' ) ) {
		WC_Install::install();
		WC_Install::create_pages();
		update_option( 'woocommerce_onboarding_profile', array( 'skipped' => true ) );
		delete_transient( '_wc_activation_redirect' );
	}

	qp_run_setup();
	update_option( 'qp_setup_version', QP_SETUP_VERSION );
	flush_rewrite_rules();
	echo "Shop setup finished: categories, attributes, pages and menus created.\n";
}
