# VediSMM — Strapi content to social media drafts

VediSMM connects Strapi content operations with social media publishing. Authenticated admins can send entries to VediSMM drafts and publish queues with idempotency keys based on content type, entry ID and update timestamp.

## Highlights

- Works with Strapi 5.
- Maps title/name, body/content/description, public URL, selected destinations and tracking options to the strict VediSMM draft input.
- Uses environment variables for API base URL and token.
- Admin route protected by Strapi admin authentication and CSRF token checks.
- npm artifact validation and Docker smoke checks.

## Requirements

This plugin requires a VediSMM account and a personal access token. VediSMM is an external service used to schedule and publish social media content.

Marketplace URL: [Strapi Marketplace](https://market.strapi.io/).
