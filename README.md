# AAC Mobile App

AAC Mobile App is a React-based member portal for the American Alpine Club that can run in three closely related modes:

- as a web app during local development
- embedded inside WordPress through the packaged `AAC Member Portal` plugin
- wrapped as an iOS / Android app with Capacitor

The project also includes a separate WordPress sync plugin and a lightweight webhook receiver for syncing page-matched content from WordPress into a standalone app backend flow.

## What this repo includes

- React member portal UI with account, membership, publications, rescue, discounts, podcasts, events, donations, and store flows
- WordPress member API integration under `/wp-json/aac/v1`
- packaged WordPress embed plugin in `wordpress/aac-member-portal/`
- standalone WordPress content sync plugin in `wordpress/wordpress-page-matched-sync/`
- Node-based webhook receiver for WordPress sync events in `server/wordpress-sync-server.mjs`
- Capacitor configuration for iOS and Android wrappers

## Main routes

The app currently ships these core routes:

- `/`
- `/store`
- `/publications`
- `/rescue`
- `/discounts`
- `/podcasts`
- `/meetups`
- `/membership`
- `/contact`
- `/account`
- `/donate`
- `/login`
- `/product/:id`
- `/payment`
- `/success`

## Tech stack

- React 18
- Vite 4
- React Router
- Tailwind CSS
- Radix UI primitives
- Capacitor for native wrappers
- WordPress REST API for the embedded member experience

## Repository layout

```text
src/                         React app source
docs/                        Integration and deployment docs
server/                      Standalone webhook receiver
wordpress/aac-member-portal/ WordPress embed + member API plugin
wordpress/wordpress-page-matched-sync/
                             Separate WordPress content sync plugin
android/                     Capacitor Android project
ios/                         Capacitor iOS project
tools/                       Packaging and helper scripts
```

## Prerequisites

- Node.js 18+ recommended
- npm
- Xcode for iOS builds
- Android Studio for Android builds
- A WordPress site if you are using the embedded portal mode

## Install

From the project root:

```bash
npm install
```

## Available scripts

```bash
npm run dev
npm run dev:mobile
npm run build
npm run build:mobile
npm run preview
npm run package:wordpress
npm run cap:sync
npm run sync:mobile
npm run sync:webhooks
```

## Local development

Start the web app:

```bash
npm run dev
```

For mobile-oriented local behavior:

```bash
npm run dev:mobile
```

## Environment notes

This project can target WordPress or a standalone backend depending on runtime configuration.

Common variables:

```bash
VITE_WORDPRESS_API_BASE=https://your-site.com/wp-json/aac/v1
VITE_MEMBER_API_BASE=https://api.your-domain.com
VITE_BACKEND_MODE=standalone
VITE_COMMERCE_PROVIDER=shopify
VITE_APP_RUNTIME=mobile
VITE_MOBILE_APP_URL=https://your-site.com/member-portal
```

The repo also includes `.env.mobile` for the checked-in mobile build defaults.

## WordPress mode

The embedded WordPress mode is the primary integrated deployment path in this repo.

### Build the WordPress plugin package

```bash
npm run package:wordpress
```

That will:

1. build the React frontend into `dist/`
2. copy the built app into `wordpress/aac-member-portal/app/`

The installable plugin then lives at:

- `wordpress/aac-member-portal/`

### What the WordPress plugin does

- embeds the React app on a WordPress page via shortcode
- exposes `/wp-json/aac/v1` member endpoints
- uses normal WordPress cookies and nonces for auth
- can pull membership information from Paid Memberships Pro

### Shortcode

Use this on the WordPress page where the portal should render:

```text
[aac_member_portal]
```

## Standalone backend mode

The frontend can also target a non-WordPress backend. The contract is documented in:

- `docs/standalone-backend-contract.md`

This is useful when auth, membership, billing, or store functionality needs to live outside WordPress.

## Mobile app workflow

This repo already contains Capacitor setup for iOS and Android.

Typical flow:

```bash
npm run build:mobile
npm run cap:sync
npx cap open ios
npx cap open android
```

Capacitor config lives in:

- `capacitor.config.ts`

## WordPress content sync

This repo includes a second plugin for syncing mapped WordPress content into the app ecosystem:

- source: `WordPress Sync Plugin/`
- packaged copy: `wordpress/wordpress-page-matched-sync/`
- zip package: `wordpress/wordpress-page-matched-sync.zip`

That plugin provides:

- a settings screen in WordPress
- route mapping per page/post
- REST exports under `/wp-json/page-matched-sync/v1`
- signed webhook delivery for publish / update / delete / full sync events

## Webhook receiver

The standalone receiver for those sync webhooks lives at:

- `server/wordpress-sync-server.mjs`

Run it with:

```bash
WORDPRESS_SYNC_TOKEN=your-shared-sync-token npm run sync:webhooks
```

By default it listens for:

- `POST /api/wordpress-sync`
- `GET /api/wordpress-sync/health`

and stores the latest synced content state in:

- `data/wordpress-sync-state.json`

## Documentation

- `docs/wordpress-hosting.md`
- `docs/wordpress-endpoints.md`
- `docs/mobile-build.md`
- `docs/standalone-backend-contract.md`
- `docs/wordpress-sync-webhooks.md`

## Notes

- `node_modules/`, build output, zips, and local sync state should not be committed.
- The WordPress member portal plugin and the WordPress sync plugin are separate on purpose.
- The mobile wrapper depends on a real HTTPS backend or WordPress site for production use.
