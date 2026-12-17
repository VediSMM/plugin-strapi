# VediSMM for Strapi

Set link defaults for new drafts in the VediSMM admin page. Saving settings or content in Strapi does not publish anything. Your integration creates a draft through `POST /vedismm/submit`. Use the [VediSMM calendar](https://vedismm.ru/app/calendar) to schedule posts.

Configure short links and network attribution with English and Russian help and save feedback.

Requires Strapi 5, server access, a VediSMM account and a server-side API token. VediSMM is an external service for scheduling and publishing social media posts. Use an authenticated Strapi admin session with `plugin::vedismm.submit` and read permission on the entry. For a custom `api::` content type use the numeric `entryId` instead of the string `documentId`.
