# WordPress Page Matched Sync

This plugin gives the WordPress Page Matched Web App a dedicated sync layer separate from the embedded portal plugin.

It does four things:

- exposes signed REST endpoints for synced content
- lets editors map a page or post to an app route
- pushes webhook events when synced content changes
- provides a manual full-sync action from WordPress admin

## What gets synced

By default the plugin can sync published `page` and `post` entries. Each supported entry gets a sidebar panel in the editor with:

- a sync on/off toggle
- an optional app route override like `/membership/benefits`

If no route is entered, the plugin uses the post permalink path.

## REST API

Namespace:

```text
/wp-json/page-matched-sync/v1
```

Endpoints:

- `GET /manifest`
- `GET /items`
- `GET /items/<id>`

If a shared sync token is configured, send it with either:

```text
Authorization: Bearer YOUR_TOKEN
```

or:

```text
X-Page-Matched-Token: YOUR_TOKEN
```

Example:

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://example.com/wp-json/page-matched-sync/v1/items?post_type=page
```

## Webhooks

Set a webhook URL in `Settings > Page Matched Sync` to receive signed JSON payloads for:

- `content.published`
- `content.updated`
- `content.deleted`
- `content.full_sync`

When a token is configured, outgoing webhook requests include:

- `Authorization: Bearer YOUR_TOKEN`
- `X-Page-Matched-Signature: sha256=<hmac>`

## Install

1. Copy this folder into `wp-content/plugins/wordpress-page-matched-sync`
2. Activate **WordPress Page Matched Sync**
3. Open `Settings > Page Matched Sync`
4. Set the web app URL, webhook URL, and shared sync token
5. Edit the pages/posts you want to sync and confirm their route mapping

## Notes

- This plugin is meant to complement the existing member portal WordPress plugin, not replace it.
- The first version keeps storage simple by reading synced content directly from WordPress posts and post meta.
