<?php
/**
 * Plugin Name: WordPress Page Matched Sync
 * Description: Syncs mapped WordPress pages and posts to the Page Matched web app through REST exports and signed webhooks.
 * Version: 0.1.0
 * Author: OpenAI
 */

if (!defined('ABSPATH')) {
	exit;
}

define('WP_PAGE_MATCHED_SYNC_VERSION', '0.1.0');
define('WP_PAGE_MATCHED_SYNC_FILE', __FILE__);
define('WP_PAGE_MATCHED_SYNC_DIR', plugin_dir_path(__FILE__));
define('WP_PAGE_MATCHED_SYNC_URL', plugin_dir_url(__FILE__));

require_once WP_PAGE_MATCHED_SYNC_DIR . 'includes/class-wordpress-page-matched-sync-content.php';
require_once WP_PAGE_MATCHED_SYNC_DIR . 'includes/class-wordpress-page-matched-sync-webhooks.php';
require_once WP_PAGE_MATCHED_SYNC_DIR . 'includes/class-wordpress-page-matched-sync-admin.php';
require_once WP_PAGE_MATCHED_SYNC_DIR . 'includes/class-wordpress-page-matched-sync-rest.php';
require_once WP_PAGE_MATCHED_SYNC_DIR . 'includes/class-wordpress-page-matched-sync-plugin.php';

register_activation_hook(WP_PAGE_MATCHED_SYNC_FILE, ['WordPress_Page_Matched_Sync_Plugin', 'activate']);

new WordPress_Page_Matched_Sync_Plugin();
