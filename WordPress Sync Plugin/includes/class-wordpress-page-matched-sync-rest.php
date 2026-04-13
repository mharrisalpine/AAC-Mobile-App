<?php

if (!defined('ABSPATH')) {
	exit;
}

class WordPress_Page_Matched_Sync_REST {
	const ROUTE_NAMESPACE = 'page-matched-sync/v1';

	/**
	 * @var WordPress_Page_Matched_Sync_Content
	 */
	private $content;

	public function __construct(WordPress_Page_Matched_Sync_Content $content) {
		$this->content = $content;

		add_action('rest_api_init', [$this, 'register_routes']);
	}

	public function register_routes() {
		register_rest_route(self::ROUTE_NAMESPACE, '/manifest', [
			'methods' => WP_REST_Server::READABLE,
			'callback' => [$this, 'get_manifest'],
			'permission_callback' => [$this, 'authorize'],
		]);

		register_rest_route(self::ROUTE_NAMESPACE, '/items', [
			'methods' => WP_REST_Server::READABLE,
			'callback' => [$this, 'get_items'],
			'permission_callback' => [$this, 'authorize'],
			'args' => [
				'post_type' => [
					'type' => 'string',
					'required' => false,
				],
				'route' => [
					'type' => 'string',
					'required' => false,
				],
				'slug' => [
					'type' => 'string',
					'required' => false,
				],
				'modified_after' => [
					'type' => 'string',
					'required' => false,
				],
				'page' => [
					'type' => 'integer',
					'default' => 1,
				],
				'per_page' => [
					'type' => 'integer',
					'default' => 25,
				],
				'include_content' => [
					'type' => 'boolean',
					'default' => true,
				],
			],
		]);

		register_rest_route(self::ROUTE_NAMESPACE, '/items/(?P<id>\d+)', [
			'methods' => WP_REST_Server::READABLE,
			'callback' => [$this, 'get_item'],
			'permission_callback' => [$this, 'authorize'],
		]);
	}

	public function authorize(WP_REST_Request $request) {
		return $this->content->authorize_request($request);
	}

	public function get_manifest() {
		$posts = $this->content->get_synced_posts();
		$routes = array_map(function ($post) {
			return [
				'id' => (int) $post->ID,
				'type' => $post->post_type,
				'slug' => $post->post_name,
				'route' => $this->content->get_route($post),
				'modified_gmt' => get_post_modified_time('c', true, $post),
			];
		}, $posts);

		return rest_ensure_response([
			'site' => [
				'name' => get_bloginfo('name'),
				'url' => home_url('/'),
			],
			'app' => [
				'base_url' => $this->content->get_setting('app_base_url', ''),
			],
			'generated_at' => gmdate('c'),
			'endpoints' => [
				'manifest' => rest_url(self::ROUTE_NAMESPACE . '/manifest'),
				'items' => rest_url(self::ROUTE_NAMESPACE . '/items'),
				'item' => rest_url(self::ROUTE_NAMESPACE . '/items/{id}'),
			],
			'post_types' => $this->content->get_setting('post_types', []),
			'count' => count($routes),
			'routes' => $routes,
		]);
	}

	public function get_items(WP_REST_Request $request) {
		$post_type_param = trim((string) $request->get_param('post_type'));
		$post_types = $post_type_param ? array_map('sanitize_key', array_map('trim', explode(',', $post_type_param))) : $this->content->get_setting('post_types', []);
		$route = $this->content->sanitize_route_input($request->get_param('route'));
		$slug = sanitize_title_for_query((string) $request->get_param('slug'));
		$modified_after = $request->get_param('modified_after');
		$page = max(1, (int) $request->get_param('page'));
		$per_page = min(100, max(1, (int) $request->get_param('per_page')));
		$include_content = rest_sanitize_boolean($request->get_param('include_content'));

		$posts = $this->content->get_synced_posts([
			'post_type' => $post_types,
		]);

		$items = array_values(array_filter(array_map(function ($post) use ($include_content) {
			return $this->content->serialize_post($post, $include_content);
		}, $posts), function ($item) use ($route, $slug, $modified_after) {
			if (!$item) {
				return false;
			}

			if ($route && $item['route'] !== $route) {
				return false;
			}

			if ($slug && $item['slug'] !== $slug) {
				return false;
			}

			if ($modified_after) {
				$after_ts = strtotime((string) $modified_after);
				$item_ts = strtotime($item['modified_gmt']);
				if ($after_ts && $item_ts && $item_ts <= $after_ts) {
					return false;
				}
			}

			return true;
		}));

		$total = count($items);
		$offset = ($page - 1) * $per_page;

		return rest_ensure_response([
			'generated_at' => gmdate('c'),
			'page' => $page,
			'per_page' => $per_page,
			'total' => $total,
			'items' => array_slice($items, $offset, $per_page),
		]);
	}

	public function get_item(WP_REST_Request $request) {
		$post = get_post((int) $request['id']);

		if (!$post instanceof WP_Post || !$this->content->is_publicly_syncable($post)) {
			return new WP_Error('wp_page_matched_sync_not_found', 'Synced content not found.', ['status' => 404]);
		}

		return rest_ensure_response($this->content->serialize_post($post));
	}
}
