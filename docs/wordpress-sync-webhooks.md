# WordPress Sync Webhooks

This repo now includes a small standalone webhook receiver for the `WordPress Page Matched Sync` plugin.

## What it does

- accepts `POST /api/wordpress-sync`
- verifies the shared sync token or `X-Page-Matched-Signature`
- stores the latest synced content state in `data/wordpress-sync-state.json`
- exposes `GET /api/wordpress-sync/health`
- exposes `GET /api/wordpress-sync` for inspection when the bearer token is provided

## Run it locally

From the project root:

```bash
WORDPRESS_SYNC_TOKEN=your-shared-sync-token npm run sync:webhooks
```

Optional environment variables:

```bash
WORDPRESS_SYNC_HOST=127.0.0.1
WORDPRESS_SYNC_PORT=8787
WORDPRESS_SYNC_PATH=/api/wordpress-sync
WORDPRESS_SYNC_STATE_FILE=data/wordpress-sync-state.json
```

Local URLs:

- webhook receiver: `http://127.0.0.1:8787/api/wordpress-sync`
- health check: `http://127.0.0.1:8787/api/wordpress-sync/health`

## What to paste into WordPress

If you deploy this receiver at:

```text
https://sync.example.com
```

then the WordPress plugin `Webhook URL` should be:

```text
https://sync.example.com/api/wordpress-sync
```

If you run it locally, WordPress staging cannot reach `localhost` directly. Use a public tunnel or deploy it to a reachable host first.

## App Base URL

`App Base URL` is the public browser URL where the Page Matched app itself is opened by users.

Examples:

- `https://app.example.com`
- `https://app.example.com/member-portal/`
- `https://wondrous-marshallleeharris.wpcomstaging.com/member-portal/`

## Quick test

Health check:

```bash
curl http://127.0.0.1:8787/api/wordpress-sync/health
```

Inspect stored sync state:

```bash
curl -H "Authorization: Bearer your-shared-sync-token" \
  http://127.0.0.1:8787/api/wordpress-sync
```
