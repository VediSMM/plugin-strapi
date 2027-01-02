# Changelog

## 1.7.0

Open RSS and Atom setup in the owner workspace and check for duplicate submissions.

## [1.6.0] - 2026-12-28

- Document client-bound agency credentials for server publishing.

## [1.5.1] - 2026-12-23

- Support draft creation with a VediSMM token scoped to one VK community. Reject conflicting selections before sending a request.

## [1.5.0] - 2026-12-20

- Open the VediSMM audience report and optionally read workspace audience data on the server with analytics:read.

## 1.4.1 - 2026-12-19

- The plugin identifies the CMS in authenticated requests and reports HTTP 429.

## 1.4.0 - 2026-12-17

- Add an optional VK community message button to new drafts.

## [1.3.0] - 2026-12-17

- Use native Strapi controls, localized English and Russian labels, concise help and recoverable error states.
- Show only the presence of a server token and stop outgoing submissions without credentials.
- Register the Strapi plugin for discovery and enforce Content Manager read permissions on entries.
- Include setup and draft request examples in both languages with the installable archive.

## [1.2.0] - 2026-12-03

- Link to the VediSMM calendar, CSV import and connected accounts in the CMS documentation.
- Explain inactive social connections, API token problems, and transient provider failures without exposing raw upstream error bodies.

## 1.1.0 - 2026-08-15

- Keep draft payloads within the strict `PostCreateRequest` key set; CMS identity remains only in the separately derived idempotency key.
- Add strict nested tracking settings with server-side dependency clamping.
- Register a permission-protected, accessible admin settings page backed by the Strapi plugin store.
- Verify the native controller-to-mapper-to-configured-HTTP submission path.
- Document unchanged inputs and exact `utm_source`/`utm_term` precedence in English and Russian.
- Target Strapi 5 and use its native admin API without unresolved cross-version imports; Strapi 4 is no longer declared compatible.
- Initialize the independent Strapi plugin repository boundary.
- Add distribution, contribution, and security documents.
