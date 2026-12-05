# Canonical website monitoring hardening

## Reproduced cause

The scheduled monitor was checking the retired preview hostname, with a preview
release marker, photo bytes from before the production photo optimization, and
an old preview Worker. The retired homepage correctly returns HTTP 308 to
`https://www.teamsmanagement.com/`. Inspecting that empty redirect as application
HTML produced three misleading incident classifications. The active error query
also requested a fixed October-to-current window; Cloudflare rejected it for
exceeding its 4w4d permitted range. These observations do not establish intrusion.

## Changed behavior

- Check canonical HTML directly, with redirects disabled. Alert on unexpected
  canonical redirects; never follow a new/unreviewed destination automatically.
- Check the retired homepage separately: require HTTP 308 and the exact canonical
  HTTPS destination. A foreign host, HTTP downgrade, changed path or status fails.
- Check release and metadata only on a 200 HTML response. Errors and redirect
  bodies cannot masquerade as missing application metadata.
- Bound active Worker analytics to the current UTC day (or a later release start),
  and key error deltas by that window so midnight does not replay older counts.
- Keep exact photo checksum/release checks and monitoring-failure alerts enabled.

## Operational activation

The existing scheduler remains half-hourly. Its read-only script uses this
checkout and a new private mode-0600 configuration; the previous checkout and
configuration are retained for rollback. No production website, DNS, database,
credentials, or release was changed.

The reviewed baseline is `analytics-real-1189ab8`, attributed to application
commit `1189ab8` and the recorded production release documentation. Three 480px
photo checksums are taken from that commit's generated manifest, not copied from
live responses. The canonical runtime is `teams-retail-order-runtime-20261106`.

On a future approved release or hostname change, reconcile the canonical host,
actual gateway binding, runtime, expected marker and generated photo manifest
as one reviewable monitor configuration update. Verify the candidate configuration
before switching the existing job. Never auto-accept a changed live fingerprint
or checksum. Keep a rollback copy. Run the monitor once directly, then through
the existing scheduler, and distinguish a forced run from future timed execution.

## Verification

- 22 targeted JavaScript regression tests passed; seven Python integrity gate
  tests passed. TypeScript (`tsc --noEmit`) passed.
- Direct live snapshot: canonical HTTP 200, retired preview HTTP 308, three
  exact photo checks passed, no monitor problems or provider diagnostics.
- Anonymous Admin/tenant session APIs denied with 401; analytics denied with 404;
  all three returned private/no-store and non-indexable responses.
- Canonical DNS resolves through the existing Pages gateway. Desktop 1440px,
  tablet 800px, mobile 390px checks found no horizontal overflow; visible hero
  images loaded; browser reported no page errors.
- This is bounded anonymous/runtime verification, not authenticated client
  isolation QA, a forensic clearance, or a new application release.

The existing scheduler was switched to the validated monitor and private config.
A forced scheduler run completed successfully in 5.7 seconds with an empty
notification (healthy/no alert). The next automatic half-hourly run is not yet
verified; no extra verification automation was created.
