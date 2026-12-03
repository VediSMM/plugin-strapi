# VediSMM for Strapi

VediSMM for Strapi sends entries from Strapi content types to VediSMM drafts and publish queues. The plugin provides server-side services and an admin route for authenticated Strapi users.

## Requirements

- Strapi 5.
- Node.js 18 or newer.
- A VediSMM account and a personal access token with `posts:write`, `posts:publish`, `accounts:read`, and `groups:read` scopes.

## Installation

1. Install `@vedismm/strapi-plugin-vedismm`.
2. Set `VEDISMM_API_BASE_URL=https://vedismm.ru/api/v1`.
3. Set `VEDISMM_API_TOKEN` in your secret environment.
4. Rebuild the Strapi admin panel and restart Strapi.

## Link tracking

The registered VediSMM admin page has two unchecked settings. **Shorten links**
asks VediSMM to create a separate short link for each target network. **Add
network source** is enabled only while shortening is selected. Saving or
submitting with shortening off clears source attribution on the server. The
authenticated admin routes enforce the matching Strapi plugin permissions.

The plugin persists and repopulates the two choices from the Strapi plugin
store, then sends only `options.tracking.shorten_links` and
`options.tracking.add_source`. Only the boolean `true` enables a setting; the
plugin rejects string and numeric lookalikes. It does not rewrite content or
URLs and stores no generated-link state.

UTM precedence is server-owned: when non-empty `utm_source` is absent, VediSMM
adds `utm_source=<network>` and preserves existing `utm_term`. When
`utm_source` exists, VediSMM preserves it and replaces all existing `utm_term`
values (or adds one) with exactly one `utm_term=<network>`. Every other query
parameter, encoded value, its order, and the fragment remains unchanged.

The outgoing draft request uses only the server-configured
`VEDISMM_API_BASE_URL` and Bearer `VEDISMM_API_TOKEN`; browser input cannot
provide either value.

Official marketplace: [Strapi Marketplace](https://market.strapi.io/).

## Publishing

Run `npm pack` or `bash scripts/package.sh --check` to verify the npm artifact before submitting the package to Strapi Marketplace.

## Calendar readiness and CSV import

Use the [VediSMM calendar](https://vedismm.ru/app/calendar) to review which scheduled destinations may need attention. Use [CSV import](https://vedismm.ru/app/calendar/import) for full content plans. This integration continues to send individual CMS entries.

If VediSMM reports an inactive social account, open [Connected accounts](https://vedismm.ru/app/accounts), confirm the affected destination, and reconnect it if requested. Then recheck the calendar or recover only copies that VediSMM confirmed were skipped. An invalid integration API token or missing API scope is corrected in the CMS configuration, while a temporary social-network outage should be checked again later. The integration does not retry already delivered posts.

For a custom batch integration, use the [REST API reference](https://vedismm.ru/docs/api) to preview the calendar import and confirm the validated plan separately.
