<?php

if (!defined('ABSPATH')) {
	exit;
}

class WordPress_Page_Matched_Sync_Admin {
	/**
	 * @var WordPress_Page_Matched_Sync_Content
	 */
	private $content;

	/**
	 * @var WordPress_Page_Matched_Sync_Webhooks
	 */
	private $webhooks;

	public function __construct(
		WordPress_Page_Matched_Sync_Content $content,
		WordPress_Page_Matched_Sync_Webhooks $webhooks
	) {
		$this->content = $content;
		$this->webhooks = $webhooks;

		add_action('admin_init', [$this, 'register_settings']);
		add_action('admin_menu', [$this, 'register_menu']);
		add_action('add_meta_boxes', [$this, 'register_meta_boxes']);
		add_action('save_post', [$this, 'save_meta_box'], 10, 2);
		add_action('admin_post_wp_page_matched_sync_send_full_sync', [$this, 'handle_manual_full_sync']);
	}

	public function register_settings() {
		register_setting(
			'wp_page_matched_sync',
			WordPress_Page_Matched_Sync_Content::OPTION_KEY,
			[$this, 'sanitize_settings']
		);
	}

	public function sanitize_settings($settings) {
		$settings = is_array($settings) ? $settings : [];
		$current = $this->content->get_settings();
		$sync_token = sanitize_text_field($settings['sync_token'] ?? '');

		return [
			'app_base_url' => esc_url_raw($settings['app_base_url'] ?? ''),
			'webhook_url' => esc_url_raw($settings['webhook_url'] ?? ''),
			'sync_token' => '' !== $sync_token ? $sync_token : ($current['sync_token'] ?: wp_generate_password(48, false, false)),
			'post_types' => $this->content->sanitize_post_types($settings['post_types'] ?? []),
			'auto_sync' => empty($settings['auto_sync']) ? '0' : '1',
		];
	}

	public function register_menu() {
		add_options_page(
			'Page Matched Sync',
			'Page Matched Sync',
			'manage_options',
			'wp-page-matched-sync',
			[$this, 'render_settings_page']
		);
	}

	public function register_meta_boxes() {
		foreach (array_keys($this->content->get_supported_post_types()) as $post_type) {
			add_meta_box(
				'wp-page-matched-sync',
				'Page Matched Sync',
				[$this, 'render_meta_box'],
				$post_type,
				'side',
				'high'
			);
		}
	}

	public function render_meta_box($post) {
		wp_nonce_field('wp_page_matched_sync_meta_box', 'wp_page_matched_sync_meta_box_nonce');

		$enabled = $this->content->get_sync_enabled($post->ID);
		$route = get_post_meta($post->ID, WordPress_Page_Matched_Sync_Content::META_ROUTE, true);
		?>
		<p>
			<label>
				<input type="checkbox" name="wp_page_matched_sync_enabled" value="1" <?php checked($enabled); ?> />
				Sync this entry to the Page Matched app
			</label>
		</p>
		<p>
			<label for="wp_page_matched_sync_route"><strong>App route</strong></label>
			<input
				type="text"
				class="widefat"
				id="wp_page_matched_sync_route"
				name="wp_page_matched_sync_route"
				value="<?php echo esc_attr($route); ?>"
				placeholder="/membership/benefits"
			/>
		</p>
		<p class="description">
			Leave the route empty to use the post permalink path.
		</p>
		<?php
	}

	public function save_meta_box($post_id, $post) {
		if (!$post instanceof WP_Post) {
			return;
		}

		if (!isset($_POST['wp_page_matched_sync_meta_box_nonce'])) {
			return;
		}

		if (!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['wp_page_matched_sync_meta_box_nonce'])), 'wp_page_matched_sync_meta_box')) {
			return;
		}

		if (wp_is_post_autosave($post_id) || wp_is_post_revision($post_id)) {
			return;
		}

		if (!current_user_can('edit_post', $post_id)) {
			return;
		}

		$enabled = empty($_POST['wp_page_matched_sync_enabled']) ? '0' : '1';
		$route = isset($_POST['wp_page_matched_sync_route'])
			? $this->content->sanitize_route_input(wp_unslash($_POST['wp_page_matched_sync_route']))
			: '';

		update_post_meta($post_id, WordPress_Page_Matched_Sync_Content::META_SYNC_ENABLED, $enabled);

		if ('' === $route) {
			delete_post_meta($post_id, WordPress_Page_Matched_Sync_Content::META_ROUTE);
		} else {
			update_post_meta($post_id, WordPress_Page_Matched_Sync_Content::META_ROUTE, $route);
		}
	}

	public function handle_manual_full_sync() {
		if (!current_user_can('manage_options')) {
			wp_die('You are not allowed to do that.');
		}

		check_admin_referer('wp_page_matched_sync_send_full_sync');

		$response = $this->webhooks->send_full_sync();
		$args = [
			'page' => 'wp-page-matched-sync',
		];

		if (is_wp_error($response)) {
			$args['sync_status'] = 'error';
			$args['sync_message'] = $response->get_error_message();
		} else {
			$status_code = (int) wp_remote_retrieve_response_code($response);
			$args['sync_status'] = ($status_code >= 200 && $status_code < 300) ? 'success' : 'error';
			$args['sync_message'] = ($status_code >= 200 && $status_code < 300)
				? 'Full sync request sent.'
				: sprintf('Webhook responded with HTTP %d.', $status_code);
		}

		wp_safe_redirect(add_query_arg($args, admin_url('options-general.php')));
		exit;
	}

	public function render_settings_page() {
		if (!current_user_can('manage_options')) {
			return;
		}

		$settings = $this->content->get_settings();
		$last_delivery = get_option(WordPress_Page_Matched_Sync_Content::LAST_DELIVERY_OPTION_KEY, []);
		$endpoint = untrailingslashit(rest_url(WordPress_Page_Matched_Sync_REST::ROUTE_NAMESPACE));
		?>
		<div class="wrap">
			<h1>Page Matched Sync</h1>
			<?php $this->render_status_notice(); ?>
			<p>
				This plugin exports mapped WordPress content for the Page Matched web app and can push signed webhook events whenever synced content changes.
			</p>
			<form method="post" action="options.php">
				<?php settings_fields('wp_page_matched_sync'); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row"><label for="wp_page_matched_sync_app_base_url">App Base URL</label></th>
						<td>
							<input
								type="url"
								class="regular-text"
								id="wp_page_matched_sync_app_base_url"
								name="<?php echo esc_attr(WordPress_Page_Matched_Sync_Content::OPTION_KEY); ?>[app_base_url]"
								value="<?php echo esc_attr($settings['app_base_url']); ?>"
								placeholder="https://app.example.com"
							/>
							<p class="description">Used for reference in the manifest and admin UI.</p>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="wp_page_matched_sync_webhook_url">Webhook URL</label></th>
						<td>
							<input
								type="url"
								class="regular-text"
								id="wp_page_matched_sync_webhook_url"
								name="<?php echo esc_attr(WordPress_Page_Matched_Sync_Content::OPTION_KEY); ?>[webhook_url]"
								value="<?php echo esc_attr($settings['webhook_url']); ?>"
								placeholder="https://app.example.com/api/wordpress-sync"
							/>
							<p class="description">Optional. When set, publish/update/delete events are pushed to this URL.</p>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="wp_page_matched_sync_token">Shared Sync Token</label></th>
						<td>
							<input
								type="text"
								class="regular-text code"
								id="wp_page_matched_sync_token"
								name="<?php echo esc_attr(WordPress_Page_Matched_Sync_Content::OPTION_KEY); ?>[sync_token]"
								value="<?php echo esc_attr($settings['sync_token']); ?>"
							/>
							<p class="description">Used to protect the REST export and sign outgoing webhook payloads.</p>
						</td>
					</tr>
					<tr>
						<th scope="row">Synced Post Types</th>
						<td>
							<?php foreach ($this->content->get_supported_post_types() as $post_type => $object) : ?>
								<label style="display:block;margin-bottom:6px;">
									<input
										type="checkbox"
										name="<?php echo esc_attr(WordPress_Page_Matched_Sync_Content::OPTION_KEY); ?>[post_types][]"
										value="<?php echo esc_attr($post_type); ?>"
										<?php checked(in_array($post_type, $settings['post_types'], true)); ?>
									/>
									<?php echo esc_html($object->labels->singular_name); ?>
								</label>
							<?php endforeach; ?>
						</td>
					</tr>
					<tr>
						<th scope="row">Automatic Webhooks</th>
						<td>
							<label>
								<input
									type="checkbox"
									name="<?php echo esc_attr(WordPress_Page_Matched_Sync_Content::OPTION_KEY); ?>[auto_sync]"
									value="1"
									<?php checked('1' === $settings['auto_sync']); ?>
								/>
								Send publish/update/delete webhooks automatically
							</label>
						</td>
					</tr>
				</table>
				<?php submit_button('Save Settings'); ?>
			</form>

			<h2>REST Endpoints</h2>
			<p><code><?php echo esc_html($endpoint . '/manifest'); ?></code></p>
			<p><code><?php echo esc_html($endpoint . '/items'); ?></code></p>
			<p class="description">Provide the token using <code>Authorization: Bearer ...</code> or <code>X-Page-Matched-Token</code> when a sync token is configured.</p>

			<h2>Manual Full Sync</h2>
			<p>Push the full published export to the configured webhook URL.</p>
			<form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
				<input type="hidden" name="action" value="wp_page_matched_sync_send_full_sync" />
				<?php wp_nonce_field('wp_page_matched_sync_send_full_sync'); ?>
				<?php submit_button('Send Full Sync', 'secondary', 'submit', false); ?>
			</form>

			<h2>Last Delivery</h2>
			<?php if (!empty($last_delivery)) : ?>
				<table class="widefat striped" style="max-width:900px;">
					<tbody>
						<tr>
							<th style="width:180px;">Time</th>
							<td><?php echo esc_html($last_delivery['time'] ?? ''); ?></td>
						</tr>
						<tr>
							<th>Event</th>
							<td><?php echo esc_html($last_delivery['event'] ?? ''); ?></td>
						</tr>
						<tr>
							<th>Webhook URL</th>
							<td><code><?php echo esc_html($last_delivery['webhook_url'] ?? ''); ?></code></td>
						</tr>
						<tr>
							<th>Result</th>
							<td><?php echo esc_html(!empty($last_delivery['success']) ? 'Success' : 'Failed'); ?></td>
						</tr>
						<tr>
							<th>Status / Message</th>
							<td><?php echo esc_html($last_delivery['status_code'] ?? $last_delivery['message'] ?? ''); ?></td>
						</tr>
					</tbody>
				</table>
			<?php else : ?>
				<p>No deliveries have been recorded yet.</p>
			<?php endif; ?>
		</div>
		<?php
	}

	private function render_status_notice() {
		if (!isset($_GET['sync_status'], $_GET['sync_message'])) {
			return;
		}

		$status = 'success' === sanitize_key(wp_unslash($_GET['sync_status'])) ? 'notice-success' : 'notice-error';
		$message = sanitize_text_field(wp_unslash($_GET['sync_message']));
		?>
		<div class="notice <?php echo esc_attr($status); ?> is-dismissible">
			<p><?php echo esc_html($message); ?></p>
		</div>
		<?php
	}
}
