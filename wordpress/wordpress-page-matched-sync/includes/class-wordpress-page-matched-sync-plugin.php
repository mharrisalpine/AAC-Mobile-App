<?php

if (!defined('ABSPATH')) {
	exit;
}

class WordPress_Page_Matched_Sync_Plugin {
	/**
	 * @var WordPress_Page_Matched_Sync_Content
	 */
	private $content;

	/**
	 * @var WordPress_Page_Matched_Sync_Webhooks
	 */
	private $webhooks;

	public function __construct() {
		$this->content = new WordPress_Page_Matched_Sync_Content();
		$this->webhooks = new WordPress_Page_Matched_Sync_Webhooks($this->content);

		if (is_admin()) {
			new WordPress_Page_Matched_Sync_Admin($this->content, $this->webhooks);
		}

		new WordPress_Page_Matched_Sync_REST($this->content);
	}

	public static function activate() {
		$content = new WordPress_Page_Matched_Sync_Content();
		$settings = $content->get_settings();

		if ('' === $settings['sync_token']) {
			$settings['sync_token'] = wp_generate_password(48, false, false);
		}

		update_option(WordPress_Page_Matched_Sync_Content::OPTION_KEY, $settings, false);
	}
}
