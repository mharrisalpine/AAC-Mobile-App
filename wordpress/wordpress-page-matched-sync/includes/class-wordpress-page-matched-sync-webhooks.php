<?php

if (!defined('ABSPATH')) {
	exit;
}

class WordPress_Page_Matched_Sync_Webhooks {
	/**
	 * @var WordPress_Page_Matched_Sync_Content
	 */
	private $content;

	public function __construct(WordPress_Page_Matched_Sync_Content $content) {
		$this->content = $content;

		add_action('transition_post_status', [$this, 'handle_status_transition'], 10, 3);
		add_action('save_post', [$this, 'handle_save_post'], 20, 3);
		add_action('before_delete_post', [$this, 'handle_before_delete'], 10, 1);
	}

	public function handle_status_transition($new_status, $old_status, $post) {
		if (!$post instanceof WP_Post || !$this->is_auto_sync_enabled()) {
			return;
		}

		if (!$this->content->is_supported_post_type($post->post_type)) {
			return;
		}

		if ('publish' === $new_status && 'publish' !== $old_status && $this->content->should_sync_post($post)) {
			$this->deliver('content.published', [
				'item' => $this->content->serialize_post($post),
			]);
			return;
		}

		if ('publish' === $old_status && 'publish' !== $new_status) {
			$this->deliver('content.deleted', [
				'item' => [
					'id' => (int) $post->ID,
					'type' => $post->post_type,
					'route' => $this->content->get_route($post),
					'slug' => $post->post_name,
				],
			]);
		}
	}

	public function handle_save_post($post_id, $post, $update) {
		if (!$update || !$post instanceof WP_Post || !$this->is_auto_sync_enabled()) {
			return;
		}

		if (wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) {
			return;
		}

		if (!$this->content->is_supported_post_type($post->post_type)) {
			return;
		}

		if ($this->content->is_publicly_syncable($post)) {
			$this->deliver('content.updated', [
				'item' => $this->content->serialize_post($post),
			]);
			return;
		}

		if ('publish' === $post->post_status) {
			$this->deliver('content.deleted', [
				'item' => [
					'id' => (int) $post->ID,
					'type' => $post->post_type,
					'route' => $this->content->get_route($post),
					'slug' => $post->post_name,
				],
			]);
		}
	}

	public function handle_before_delete($post_id) {
		$post = get_post($post_id);

		if (!$post instanceof WP_Post || !$this->is_auto_sync_enabled() || !$this->content->is_supported_post_type($post->post_type)) {
			return;
		}

		$this->deliver('content.deleted', [
			'item' => [
				'id' => (int) $post->ID,
				'type' => $post->post_type,
				'route' => $this->content->get_route($post),
				'slug' => $post->post_name,
			],
		]);
	}

	public function send_full_sync() {
		$items = array_map(function ($post) {
			return $this->content->serialize_post($post);
		}, $this->content->get_synced_posts());

		return $this->deliver('content.full_sync', [
			'items' => array_values(array_filter($items)),
			'count' => count($items),
		]);
	}

	public function deliver($event, array $payload) {
		$webhook_url = esc_url_raw($this->content->get_setting('webhook_url', ''));
		if ('' === $webhook_url) {
			return new WP_Error('wp_page_matched_sync_missing_webhook', 'A webhook URL is required to push sync events.');
		}

		$body = [
			'event' => $event,
			'site' => [
				'name' => get_bloginfo('name'),
				'url' => home_url('/'),
			],
			'sent_at' => gmdate('c'),
			'request_id' => wp_generate_uuid4(),
			'payload' => $payload,
		];

		$json_body = wp_json_encode($body);
		$token = $this->content->get_sync_token();
		$headers = [
			'Content-Type' => 'application/json',
		];

		if ('' !== $token) {
			$headers['Authorization'] = 'Bearer ' . $token;
			$headers['X-Page-Matched-Signature'] = 'sha256=' . hash_hmac('sha256', $json_body, $token);
		}

		$args = apply_filters('wp_page_matched_sync_webhook_args', [
			'timeout' => 15,
			'headers' => $headers,
			'body' => $json_body,
		], $body, $event);

		$response = wp_remote_post($webhook_url, $args);
		$this->record_delivery($event, $webhook_url, $response);

		do_action('wp_page_matched_sync_webhook_delivered', $event, $body, $response);

		return $response;
	}

	private function record_delivery($event, $webhook_url, $response) {
		$record = [
			'event' => $event,
			'webhook_url' => $webhook_url,
			'time' => gmdate('c'),
			'success' => false,
		];

		if (is_wp_error($response)) {
			$record['message'] = $response->get_error_message();
		} else {
			$status_code = (int) wp_remote_retrieve_response_code($response);
			$record['status_code'] = $status_code;
			$record['success'] = $status_code >= 200 && $status_code < 300;
			$record['message'] = substr((string) wp_remote_retrieve_body($response), 0, 500);
		}

		update_option(WordPress_Page_Matched_Sync_Content::LAST_DELIVERY_OPTION_KEY, $record, false);
	}

	private function is_auto_sync_enabled() {
		return '1' === (string) $this->content->get_setting('auto_sync', '1');
	}
}
