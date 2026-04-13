<?php
/**
 * Paid Memberships Pro integration for tier, renewal, benefits, and membership URLs.
 *
 * Name PMPro membership levels to match benefit tiers where possible:
 * Supporter, Partner, Leader, Lifetime.
 *
 * @package AAC_Member_Portal
 */

if (!defined('ABSPATH')) {
	exit;
}

class AAC_Member_Portal_PMPro {

	public static function is_available() {
		return function_exists('pmpro_getMembershipLevelForUser') && function_exists('pmpro_getOption');
	}

	/**
	 * Primary membership for portal tier display.
	 *
	 * @return array{level_id:int|null,tier:string,renewal_date:string}|null
	 */
	public static function get_primary_membership($user_id) {
		$user_id = (int) $user_id;
		if ($user_id <= 0 || !self::is_available()) {
			return null;
		}

		$membership = pmpro_getMembershipLevelForUser($user_id);
		if (empty($membership)) {
			return null;
		}

		$level_id = null;
		if (is_object($membership)) {
			$level_id = isset($membership->id) ? (int) $membership->id : (isset($membership->ID) ? (int) $membership->ID : null);
		} elseif (is_array($membership)) {
			$level_id = isset($membership['id']) ? (int) $membership['id'] : (isset($membership['ID']) ? (int) $membership['ID'] : null);
			$membership = (object) $membership;
		}

		$tier = !empty($membership->name) ? (string) $membership->name : 'Member';
		$renewal_date = '';
		if (!empty($membership->enddate)) {
			$renewal_date = gmdate('Y-m-d', strtotime($membership->enddate));
		}

		return [
			'level_id' => $level_id,
			'tier' => $tier,
			'renewal_date' => $renewal_date,
		];
	}

	/**
	 * Membership URLs for the React app backed by PMPro pages.
	 *
	 * @param int   $user_id
	 * @param array $profile_info
	 * @return array
	 */
	public static function build_membership_actions($user_id, $profile_info) {
		$empty = [
			'account_url' => '',
			'billing_url' => '',
			'cancel_url' => '',
			'current_level_id' => null,
			'current_level_checkout_url' => '',
			'levels' => new stdClass(),
		];

		if (!self::is_available()) {
			return $empty;
		}

		$account_url = self::get_pmpro_page_url('account_page_id');
		$billing_url = self::get_pmpro_page_url('billing_page_id');
		$cancel_url = self::get_pmpro_page_url('cancel_page_id');
		$checkout_url = self::get_pmpro_page_url('checkout_page_id');

		$levels = [];
		if (function_exists('pmpro_getAllLevels')) {
			$all_levels = pmpro_getAllLevels();
			if (is_array($all_levels)) {
				foreach ($all_levels as $level) {
					$level_object = is_array($level) ? (object) $level : $level;
					$level_id = isset($level_object->id) ? (int) $level_object->id : (isset($level_object->ID) ? (int) $level_object->ID : 0);
					$level_name = !empty($level_object->name) ? (string) $level_object->name : '';

					if ($level_id <= 0 || $level_name === '') {
						continue;
					}

					$levels[$level_name] = [
						'checkout_url' => $checkout_url ? add_query_arg('level', $level_id, $checkout_url) : '',
					];
				}
			}
		}

		$primary = self::get_primary_membership($user_id);
		$current_level_id = $primary ? $primary['level_id'] : null;

		return [
			'account_url' => $account_url,
			'billing_url' => $billing_url,
			'cancel_url' => $cancel_url,
			'current_level_id' => $current_level_id,
			'current_level_checkout_url' => ($checkout_url && !empty($current_level_id))
				? add_query_arg('level', $current_level_id, $checkout_url)
				: '',
			'levels' => (object) $levels,
		];
	}

	private static function get_pmpro_page_url($option_name) {
		$page_id = pmpro_getOption($option_name);
		$page_id = (int) $page_id;

		if ($page_id <= 0) {
			return '';
		}

		$url = get_permalink($page_id);
		return is_string($url) ? $url : '';
	}
}
