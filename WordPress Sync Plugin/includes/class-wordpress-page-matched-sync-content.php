<?php

if (!defined('ABSPATH')) {
	exit;
}

class WordPress_Page_Matched_Sync_Content {
	const OPTION_KEY = 'wp_page_matched_sync_settings';
	const LAST_DELIVERY_OPTION_KEY = 'wp_page_matched_sync_last_delivery';
	const META_SYNC_ENABLED = '_wp_page_matched_sync_enabled';
	const META_ROUTE = '_wp_page_matched_sync_route';

	public function get_default_settings() {
		return [
			'app_base_url' => '',
			'webhook_url' => '',
			'sync_token' => '',
			'post_types' => ['page', 'post'],
			'auto_sync' => '1',
		];
	}

	public function get_settings() {
		$settings = get_option(self::OPTION_KEY, []);
		$settings = is_array($settings) ? $settings : [];
		$settings = wp_parse_args($settings, $this->get_default_settings());
		$settings['post_types'] = $this->sanitize_post_types($settings['post_types']);
		$settings['auto_sync'] = empty($settings['auto_sync']) ? '0' : '1';

		return $settings;
	}

	public function get_setting($key, $default = '') {
		$settings = $this->get_settings();
		return array_key_exists($key, $settings) ? $settings[$key] : $default;
	}

	public function get_sync_token() {
		return (string) $this->get_setting('sync_token', '');
	}

	public function get_supported_post_types() {
		$post_types = get_post_types([
			'public' => true,
			'show_ui' => true,
		], 'objects');

		unset($post_types['attachment']);

		return $post_types;
	}

	public function sanitize_post_types($post_types) {
		$post_types = is_array($post_types) ? $post_types : [];
		$supported = array_keys($this->get_supported_post_types());
		$post_types = array_values(array_intersect(array_map('sanitize_key', $post_types), $supported));

		if (!$post_types) {
			$post_types = ['page'];
		}

		return $post_types;
	}

	public function is_supported_post_type($post_type) {
		return in_array($post_type, $this->get_setting('post_types', []), true);
	}

	public function should_sync_post($post) {
		$post = get_post($post);

		if (!$post instanceof WP_Post) {
			return false;
		}

		if (wp_is_post_revision($post->ID) || 'auto-draft' === $post->post_status) {
			return false;
		}

		if (!$this->is_supported_post_type($post->post_type)) {
			return false;
		}

		return $this->get_sync_enabled($post->ID);
	}

	public function is_publicly_syncable($post) {
		$post = get_post($post);

		if (!$this->should_sync_post($post)) {
			return false;
		}

		return 'publish' === $post->post_status;
	}

	public function get_sync_enabled($post_id) {
		$stored = get_post_meta($post_id, self::META_SYNC_ENABLED, true);

		if ('' === $stored) {
			return true;
		}

		return '1' === (string) $stored;
	}

	public function sanitize_route_input($route) {
		$route = trim((string) $route);

		if ('' === $route) {
			return '';
		}

		if (preg_match('#^https?://#i', $route)) {
			$path = wp_parse_url($route, PHP_URL_PATH);
			$route = is_string($path) ? $path : '';
		}

		$route = '/' . ltrim($route, '/');
		$route = preg_replace('#/+#', '/', $route);

		return untrailingslashit($route) ?: '/';
	}

	public function get_route($post) {
		$post = get_post($post);

		if (!$post instanceof WP_Post) {
			return '';
		}

		$stored_route = $this->sanitize_route_input(get_post_meta($post->ID, self::META_ROUTE, true));
		if ('' !== $stored_route) {
			return $stored_route;
		}

		$path = wp_parse_url(get_permalink($post), PHP_URL_PATH);
		if (is_string($path) && '' !== $path) {
			return $this->sanitize_route_input($path);
		}

		return '/' . $post->post_name;
	}

	public function get_synced_posts($args = []) {
		$defaults = [
			'post_type' => $this->get_setting('post_types', []),
			'post_status' => 'publish',
			'posts_per_page' => -1,
			'orderby' => 'modified',
			'order' => 'DESC',
			'ignore_sticky_posts' => true,
			'meta_query' => [
				[
					'relation' => 'OR',
					[
						'key' => self::META_SYNC_ENABLED,
						'compare' => 'NOT EXISTS',
					],
					[
						'key' => self::META_SYNC_ENABLED,
						'value' => '1',
						'compare' => '=',
					],
				],
			],
		];

		$query_args = wp_parse_args($args, $defaults);
		$query_args['post_type'] = $this->sanitize_post_types((array) $query_args['post_type']);

		$posts = get_posts($query_args);

		return array_values(array_filter($posts, [$this, 'is_publicly_syncable']));
	}

	public function serialize_post($post, $include_content = true) {
		$post = get_post($post);

		if (!$post instanceof WP_Post) {
			return null;
		}

		$featured_image_id = get_post_thumbnail_id($post);
		$route = $this->get_route($post);
		$excerpt_raw = has_excerpt($post) ? $post->post_excerpt : wp_trim_words(wp_strip_all_tags($post->post_content), 40);
		$author = get_userdata((int) $post->post_author);

		$item = [
			'id' => $post->ID,
			'type' => $post->post_type,
			'status' => $post->post_status,
			'slug' => $post->post_name,
			'route' => $route,
			'link' => get_permalink($post),
			'title' => [
				'raw' => get_the_title($post),
				'rendered' => html_entity_decode(wp_strip_all_tags(get_the_title($post)), ENT_QUOTES, get_bloginfo('charset')),
			],
			'excerpt' => [
				'raw' => $excerpt_raw,
				'rendered' => apply_filters('the_excerpt', $excerpt_raw),
			],
			'modified_gmt' => get_post_modified_time('c', true, $post),
			'date_gmt' => get_post_time('c', true, $post),
			'menu_order' => (int) $post->menu_order,
			'parent_id' => (int) $post->post_parent,
			'featured_image' => [
				'id' => $featured_image_id ? (int) $featured_image_id : 0,
				'url' => $featured_image_id ? wp_get_attachment_image_url($featured_image_id, 'full') : '',
				'alt' => $featured_image_id ? get_post_meta($featured_image_id, '_wp_attachment_image_alt', true) : '',
			],
			'author' => [
				'id' => $author ? (int) $author->ID : 0,
				'name' => $author ? $author->display_name : '',
			],
			'sync' => [
				'enabled' => $this->get_sync_enabled($post->ID),
				'route' => $route,
			],
			'meta' => [
				'template' => get_page_template_slug($post->ID) ?: '',
			],
		];

		if ($include_content) {
			$item['content'] = [
				'raw' => $post->post_content,
				'rendered' => apply_filters('the_content', $post->post_content),
			];
		}

		return apply_filters('wp_page_matched_sync_item', $item, $post, $include_content);
	}

	public function authorize_request(WP_REST_Request $request) {
		$token = $this->get_sync_token();

		if ('' === $token) {
			return true;
		}

		$provided = $this->get_request_token($request);

		if (hash_equals($token, $provided)) {
			return true;
		}

		return new WP_Error(
			'wp_page_matched_sync_forbidden',
			'The sync token is missing or invalid.',
			['status' => 403]
		);
	}

	private function get_request_token(WP_REST_Request $request) {
		$auth_header = (string) $request->get_header('authorization');
		if (preg_match('/Bearer\s+(.+)/i', $auth_header, $matches)) {
			return trim($matches[1]);
		}

		return trim((string) $request->get_header('x-page-matched-token'));
	}
}
