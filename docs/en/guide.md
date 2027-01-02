# Connect Strapi to VediSMM

Set link defaults for new drafts in the VediSMM admin page. Saving settings or content in Strapi does not publish anything. Your integration creates a draft through `POST /vedismm/submit`. Use the [VediSMM calendar](https://vedismm.ru/app/calendar) to schedule posts.

## Setup

Use Strapi 5, a compatible Node.js release starting at 18, access to the server environment, and a VediSMM account.

1. Run `npm install ./vedismm-strapi-plugin-vedismm-1.7.0.tgz` in the project root. Keep the plugin in the project’s regular dependencies.
2. Create a [VediSMM API token](https://vedismm.ru/app/api) with `posts:write` for drafts. Add `posts:publish` only for queueing publications. Set `VEDISMM_API_TOKEN` in the server environment and choose a unique `VEDISMM_INSTALL_ID` for each site.
3. Run `npm run build` and restart Strapi. Grant `plugin::vedismm.settings.read` to view VediSMM and `plugin::vedismm.settings.update` to edit the settings.

The token stays on the server. The API defaults to `https://vedismm.ru/api/v1`. You can override `VEDISMM_API_BASE_URL` for an isolated test server. Use only a trusted endpoint that may receive your token and posts. To rotate a token, update the server variable and restart Strapi.

## Link settings

In VediSMM, select **Shorten links** to count clicks separately for each network. Optionally select **Add the traffic source**. Click **Save settings** and reopen the page to check the saved values. If saving fails, check permissions and try again. Turning off shortening clears the source option.

Both options start off. The integration sends `options.tracking.shorten_links` and `options.tracking.add_source`. Only boolean `true` enables an option. The plugin leaves URLs in the CMS unchanged. If `utm_source` is missing or empty, VediSMM adds the network name there and preserves any `utm_term`. If `utm_source` has a value, VediSMM keeps it and sets a single `utm_term` to the network name, replacing previous values. Other parameters, order, encoding and fragments stay intact.

## Test a draft

Use an authenticated Strapi admin session with `plugin::vedismm.submit` and read permission on the entry. For a custom `api::` content type use the numeric `entryId` instead of the string `documentId`. The settings page only checks whether a token is present. To verify API access send an authenticated `POST /vedismm/submit` request to Strapi from your integration. Include `Content-Type: application/json` and a nonempty `X-CSRF-Token` from your client. Never send the VediSMM token in this request.

Replace the sample record, URL and connected VediSMM account ID with your test values.

```json
{
  "contentType": "api::article.article",
  "entryId": 42,
  "action": "draft",
  "publicUrl": "https://example.org/blog/article",
  "selection": { "accountIds": [101] }
}
```

The plugin selects a title from `title`, `name` or `slug` and text from `body`, `content` or `description`, stripping HTML. In `selection` you can also pass VediSMM `groupIds` and `mediaIds` and override defaults using `shortenLinks` and `addSource`.

Check `postId` and `status` in the response. The `draft` action only creates a draft. The explicit `publish` action also queues publication and returns a `jobId`. Requests for the same record version reuse an idempotency key per action.

For token errors check the environment variable and scopes. Reconnect inactive destinations under [Connected accounts](https://vedismm.ru/app/accounts). If the social network is unavailable, check again later. Review the calendar before resending to avoid duplicate posts.

[CSV import](https://vedismm.ru/app/calendar/import) · [API reference](https://vedismm.ru/docs/api) · [Strapi Marketplace](https://market.strapi.io/)

## VK “Message community” button

Opt in when creating a draft. Choose a VK ID community with messages enabled and add 1–10 photos to the draft in VediSMM. The button opens the chat of the publishing community. The top-level `vk_message_button` flag is off by default and independent of link tracking. Check the VK preview before publishing.

Override the saved preference on `POST /vedismm/submit` with a boolean `selection.vkMessageButton`.

## Audience

Choose “View audience report” in the VediSMM panel and sign in to your [workspace](https://vedismm.ru/app/audience). Review followers or members by network and account, 1/7/30-day changes, history and Excel export. Opening the link requires no token changes.

For server integrations, use `getAudienceReport` with `days` (7, 30 or 90), optional `accountId` and `page` (starting at 1). `GET /api/v1/analytics/audience-report` requires `analytics:read`. Keep the token on the server and restrict report access to the workspace owner. Request the next page when `has_more` is true. `null` means a measurement is unavailable.

<!-- vedismm:begin -->
## Agency client sites

Ask the owner to enable ChatGPT and API under agency access. In the agency client list choose Site token. Use it as the server-side Bearer token for this site only. Isolate configuration per client. Check destinations and start with a draft. Reset stored destination, project and post IDs when switching clients. Stop queued retries after revocation and obtain a new token after renewed consent. Never send credentials to chat or browser code.

## Drafts for one VK community

Create a community-scoped VediSMM token in [API settings](https://vedismm.ru/app/api). Set `VEDISMM_VK_ACCOUNT_ID` on the CMS server to the VediSMM connection ID shown there, for example `42`. Restart the CMS process. Keep the VK community key in VediSMM. Use only the VediSMM token in this plugin.

Create a draft and check its destination in VediSMM. This setting fills an empty selection for drafts only. A conflicting account, an account group or an invalid ID stops the request. Change both the ID and the token when switching communities. For multiple networks, remove the setting and use a suitable workspace token. A community token cannot read analytics.

All integration sessions and tokens in a workspace share 120 requests per minute and 3000 per hour. On HTTP 429, wait for `Retry-After`. [Access rules and examples](https://vedismm.ru/docs/api#vk-community-token)

For Threads, check the individual destination in VediSMM. If sign-in has expired, reconnect through OAuth. Verify uncertain delivery in the profile before retrying.

## RSS and Atom

Open RSS setup in the plugin and sign in as the workspace owner. Verify the public HTTPS feed URL, destinations and examples. Start in draft mode. Disable automatic plugin submissions for the same content to prevent duplicates. Manage feeds at https://vedismm.ru/app/rss.
<!-- vedismm:end -->
