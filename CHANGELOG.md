# Changelog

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
