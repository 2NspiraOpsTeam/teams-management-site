# Website intelligence (Cloudflare Web Analytics)

## Implementation and scope

The Admin home includes a Cloudflare-backed website intelligence panel. It queries `rumPageloadEventsAdaptiveGroups` through the authenticated, no-store `/api/admin/analytics` route. There is no custom visitor database, migration, Google tracking tag, or paid dependency.

Reports show daily page views, Cloudflare visits (arrivals, **not unique people**), property detail views, residential vs retail page interest, top properties/pages, device types, and page-view referral categories. Filters cover 7/30/90 UTC calendar days, including partial today. Cloudflare sampling, blockers, data delay and collection readiness affect results. No historical traffic is fabricated. Staff browsing public pages can be counted; referrers are page-view attribution, not inquiry conversions.

Only published property paths and allowlisted public pages are queried. Residential/retail classification follows `/properties` and `/retail`; detail views are separate from listing-page views. Admin, access, tenant and API paths are excluded from **reports**. Keep development and company production on separate site tags and exact hostnames. No account-wide fallback is permitted.

## Runtime configuration

Inspect the correct runtime and existing bindings before merging configuration. Use the development release/backup procedure in the operations index. Do not copy short-lived Wrangler OAuth credentials into application secrets.

- `CF_ANALYTICS_ACCOUNT_ID`: account containing the analytics property.
- `CF_ANALYTICS_SITE_TAG`: Cloudflare analytics site's tag (not assumed equal to the beacon token).
- `CF_ANALYTICS_HOST`: exact measured hostname without scheme/path; preview traffic must not be presented as company traffic.
- `CF_ANALYTICS_API_TOKEN`: secret, scoped to read analytics for that account; never `NEXT_PUBLIC`, never returned to a browser.
- `CF_ANALYTICS_BEACON_TOKEN`: public installation token from the site's Cloudflare snippet; optional if the owner already injects exactly one beacon automatically. Do not enable both injection methods.

The optional beacon respects browser DNT/GPC at initial loading and only initializes on public pages on the exact configured hostname. Cloudflare's SPA beacon then handles route navigation; reporting filters are not a promise that the provider never receives a private pathname after in-app navigation. Do not send contact data, account emails, application contents or arbitrary custom events to analytics.

Provider results are cached for five minutes in a bounded per-isolate server cache. Browser responses remain no-store. Missing configuration gives a setup state, upstream/auth failures give a retryable error, and an empty provider result is explicitly described as potentially unstarted collection. Truncation is rejected, not silently presented as a complete total.

## Verification and release gates

Targeted tests cover hostname/site isolation, public-path scope, retail publication, metric aggregation, empty/setup conditions, provider errors and truncated results. Verify rendered desktop/tablet/mobile, loading, setup, empty, error/retry, filter persistence and accessible daily data table. Before calling the integration live, prove the approved hostname's beacon produces an event, the matching site tag returns it, Admin displays it and anonymous API access is denied. A development setup is not company production evidence. Production enablement/release still requires the concrete owner-approved production action.

Initial read-only checks on 20 October 2026: GraphQL schema and RUM read access succeeded; no Teams records were found in the checked accounts/time ranges. The documented site-list endpoint (`GET /accounts/{account_id}/rum/site_info/list`) rejected the local OAuth credential with 403. The development hostname was registered through the existing authenticated Cloudflare dashboard and reached the installation step; the beacon has not been released. Production was not registered or changed. The runtime integration has not been supplied a scoped long-lived analytics credential. No deployment or production analytics changes were performed.

Local verification: 38 targeted tests passed; TypeScript and the OpenNext Worker build passed. The built Worker denied anonymous access (404 without a session cookie; 401 with an invalid cookie), with private no-store headers. Standalone lint is not configured and prompts for ESLint setup. Browser policy blocked navigation to the local QA harness, so rendered responsive states remain unverified. No feature deployment or end-to-end event collection was verified.

## Preview candidate — 20 October 2026

Jeffrey explicitly confirmed `https://teams-management-preview.pages.dev/` as the target, not the independent Waterbear development site. The candidate isolates the two analytics commits on the currently served property-facts source baseline; it excludes the separate shared-sign-in work and preserves all 1,333 checksum-verified photo variants.

- Exact preview hostname registered in its existing Cloudflare account. A new Account Analytics Read-only account token was created with expiry 20 October 2027, stored privately, and provisioned only on the isolated analytics Worker. No existing credential was rotated.
- Live GraphQL query using that token returned HTTP 200, no errors and zero rows for the exact preview site tag/hostname. This proves reporting authorization, not event collection.
- 12 targeted analytics tests, TypeScript and the canonical OpenNext preview build passed.
- Candidate gateway: `https://52747edb.teams-management-preview.pages.dev` (branch `analytics-review-20261020`), private Worker `teams-preview-analytics-20261020`, fingerprint `preview-analytics-09d4e5b`. The candidate-only Pages Preview service binding changed; all pre-existing variables/secrets, D1 bindings and Production configuration were verified unchanged. Stable remains gateway `a0ced234-e86b-4ec5-be56-819756cbd92e` backed by `teams-property-facts-20261020`.
- Hosted candidate currently requires Cloudflare Access authentication; the browser shows its email-code screen. Stable Admin also has no active browser session. Rendered graphs, filter persistence, responsive states, authenticated reports and event ingestion are **not yet verified**. Do not promote or describe analytics as live until these gates are completed. The collection beacon intentionally runs only on the exact stable preview hostname, not a candidate alias.
- No stable preview promotion, development-runtime change, production-company change, database mutation or test email was performed in this retry. Private rollback metadata and logs are outside Git.

### Authenticated candidate and compact sample view

On 20 October Jeffrey completed Cloudflare Access and the candidate Admin sign-in. Authenticated `/api/admin/analytics?days=7` returned 200 with `private, no-store`; the connected report returned zero traffic. The 7-day period and weekly grouping survived normal refresh. A browser-only simulated 503 displayed the operational-data-unaffected message and retry control; the interception was removed afterward.

Jeffrey requested dummy figures and a smaller intelligence view. Added an explicit, default-off sample switch: figures are generated only for display, clearly labeled, never inserted into Cloudflare or D1, and sample properties are not navigable. Refresh returns to real data. Thirteen focused tests cover provider isolation, aggregation, authorization and sample breakdown consistency; TypeScript and the canonical OpenNext build pass. Preserved 1,333 checksum-verified photo variants. Compact layout uses six breakdown cards (3 wide / 2 tablet / 1 phone), shorter chart, tighter paragraphs and a single-row headline summary. Browser QA at 1440, 820 and 390 pixels found no horizontal overflow; screenshots inspected for each width.

A single actual staff QA visit on the approved stable public homepage was instrumented temporarily in that browser with the approved provider snippet (no stable deployment/configuration change). The script loaded 200 and the provider ingestion POST returned 204. A subsequent exact-site/exact-host GraphQL query still returned no rows: ingestion acceptance is not reporting/display proof. Stable promotion and real-event reporting remain pending; sample data must not be presented as satisfying that gate. No tenant records or mail settings changed; no tenant sign-in regression is claimed from this analytics-only QA.

## Approved stable preview promotion — 20 October 2026

Jeffrey approved promotion of the compact view and display-only sample toggle for the next day's showcase. Stable Pages deployment `eeba1806-e555-476f-b2f0-ad55e5fceaf3` runs on primary branch `preview` (Pages Production environment), gateway commit `afa83d1`, private runtime `teams-preview-analytics-20261020`, Worker version `1ead88a9-aaa6-4407-8560-ef4c2b9ce147`, served application fingerprint `preview-analytics-8b92ee1`.

Only Production `TEAMS_RUNTIME` was selectively changed; both environments' variables and D1 configuration were compared and preserved. Recoverable prior pair: Pages `a0ced234-e86b-4ec5-be56-819756cbd92e` with runtime `teams-property-facts-20261020`; private pre-promotion configuration retained.

Stable authenticated Admin rendering and analytics API passed (200, private/no-store, expected fingerprint). Real empty report and sample toggle were observed on the canonical URL; desktop screenshot reviewed, six breakdown panels and mobile no-horizontal-overflow verified. Portfolio totals remained populated. Existing-session regression only; fresh emailed-code login was not repeated. Real collection remains unverified: connected report still returns zero; sample data never writes visits. Fresh page loads default to real mode; use “Show sample data” for the showcase.

## Reporting credential recovery — 29 October 2026

The shared-login preview runtime retained the exact-host analytics settings and public beacon configuration but lacked `CF_ANALYTICS_API_TOKEN`. The Admin therefore correctly returned its setup state. The existing read-only reporting credential was validated against the configured account/site/host and restored to `teams-shared-login-20261029` using a secret-only update. All existing bindings were compared and preserved; no code rebuild, database change or company-production release was needed. Provider reporting retained historical traffic. Private evidence is held outside Git.

Before switching a preview gateway to a **new Worker name**, compare required secret **names**, not just JSON variables. Write-only secrets do not transfer with copied configuration or code. Require `CF_ANALYTICS_API_TOKEN` on the destination, validate an exact-site/exact-host provider query, and check authenticated `/api/admin/analytics` for `state: ready` before declaring analytics verified. Check the public beacon independently. Never publish the token, use Wrangler OAuth as the reporting token, substitute sample data, or report provider totals as authenticated-panel proof.


## Default-collapsed production panel — 12 November 2026

At Jeffrey’s request, Website intelligence starts closed on every fresh dashboard load. Expand analytics / Minimize uses an accessible disclosure button; reporting requests start only while expanded and cancel on collapse. Range and grouping preferences remain session-persistent. Source commit `eea49ee`, active Worker version `cc23e575-2ba3-4371-a529-d4b18ae9be2c`, release header `e315c4f-analytics-collapse-20261112`; same production runtime and Pages binding retained.

Typecheck, 23 analytics tests, production OpenNext build and 1,466 photo checksum checks passed. Canonical homepage returned 200 with the new release header; new client asset contains the disclosure controls. All previous bindings except the release marker compared equal after deployment, including analytics secret presence. Anonymous analytics returned 404. No database or gateway changes.

Exact production-site/host provider query on November 12 returned no rows without errors after tracking was newly enabled. This is not proof of zero actual visitors. Earlier uncollected traffic cannot be reconstructed. Authenticated Admin display and rendered responsive/keyboard interaction remain unverified: the available Admin browser redirects to sign-in, and local harness browser navigation was unavailable. Do not equate deployment and bundle checks with rendered QA or end-to-end reporting.

## Production real reporting verified — 12 November 2026

Authenticated canonical Admin now displays actual provider traffic, not sample data. Read-only reproduction found the exact-host/site 7-day provider query returned events while 30/90-day queries returned empty groups without errors. The cause inside Cloudflare is not established; ingestion acceptance alone was insufficient to diagnose this range-dependent behavior.

Application revision `1189ab8` reads disjoint UTC windows of at most seven calendar days and merges provider counts by dimension. Boundaries do not overlap; any failed, invalid or truncated window fails the entire report rather than publishing partial totals. Existing five-minute server caching, exact-site/host/public-path scope and server-only credentials remain unchanged.

Production runtime `teams-retail-order-runtime-20261106`, active version `1c84551e-81b0-45c9-82ba-75ba37a91728` at 100%, serves fingerprint `analytics-real-1189ab8` through the existing canonical Pages gateway. Unrelated bindings were compared before/after and preserved exactly. No gateway, DNS, database or mail configuration change.

Verified all three canonical authenticated API periods return HTTP 200 with ready real reports, matching the served revision. Actual Admin controls rendered matching nonzero totals for 7/30/90 days, with sample mode off. Fresh navigation remained collapsed. Rendered mobile (390px), tablet (820px) and desktop (1440px) checks confirmed real figures; mobile/tablet had no horizontal overflow. Historical pre-collection traffic remains unavailable; recorded visits may include staff QA and are not unique people.

Validation: 569 tests across 65 files passed (26 analytics tests), production OpenNext build and TypeScript passed, 1,466 staged photo checks passed; recovery/integrity Python checks passed. No fresh email-code login test was performed; verification used the owner's existing authorized Admin session.
