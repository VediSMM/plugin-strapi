# VediSMM for Strapi

VediSMM for Strapi sends entries from Strapi content types to VediSMM drafts and publish queues. The plugin provides server-side services and an admin route for authenticated Strapi users.

## Requirements

- Strapi 4.15 or 5.
- Node.js 18 or newer.
- A VediSMM account and a personal access token with `posts:write`, `posts:publish`, `accounts:read`, and `groups:read` scopes.

## Installation

1. Install `@vedismm/strapi-plugin-vedismm`.
2. Set `VEDISMM_API_BASE_URL=https://vedismm.ru/api/v1`.
3. Set `VEDISMM_API_TOKEN` in your secret environment.
4. Rebuild the Strapi admin panel and restart Strapi.

Official marketplace: [Strapi Marketplace](https://market.strapi.io/).

## Publishing

Run `npm pack` or `bash scripts/package.sh --check` to verify the npm artifact before submitting the package to Strapi Marketplace.
