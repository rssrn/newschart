# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.27.4] - 2027-01-01

Security updates for Tomcat and other dependencies.

### Changed
- **Spring Boot 4.2.1** (was 4.2.0). It manages Tomcat 11.0.30, so the `tomcat.version` override is removed.
- **Frontend tooling updates** (#136) — Vite 8.4.0, ESLint 10.16.0, autoprefixer 10.7.1.

### Security
- **Tomcat 11.0.30**: CVE-2026-138046 (WebDAV constraint bypass) and CVE-2026-136989 (HTTP/2 request/response mix-up), both CVSSv4 9.3. The app enables neither WebDAV nor HTTP/2, so it does not appear to have been exposed.
- **Netty 4.2.22 and Spring Framework 7.1.1**, via Spring Boot 4.2.1, clear the CVEs reported against the previous versions.
- **Jackson 2.21.10 / 3.1.10, MongoDB driver 5.16.0, commons-codec 1.23.0, commons-lang3 3.22.0**: overrides, because Boot 4.2.1 still manages affected versions.
- **cross-spawn 7.1.2, minimatch 11.0.33, semver 6.3.2** (dev-only): clears all open Dependabot alerts.
- **Known remaining**: okhttp CVE-2026-129482 (CVSSv4 6.3, certificate pinning) has no fixed release. The app's own code does not use pinning.

## [0.27.3] - 2026-11-29

A Tomcat security fix, a Node 26 build, and a tidy-up of dependency overrides.

### Changed
- **Node 26 for the frontend build** (CI and the Dockerfile build stage; was Node 22), with jsdom 31. Node 26's built-in `localStorage` shadowed jsdom's in Vitest, so it is disabled in test workers.
- **Vitest 5**. `legacy-peer-deps` is no longer needed and is gone from `.npmrc`, CI and the Dockerfile. Frontend `overrides` that no audit fix needs any more (brace-expansion, nanoid, browserslist) are dropped, along with the unused `prop-types` and a duplicate `@vitejs/plugin-react`. Testing libraries move to `devDependencies`.
- **Backend overrides made stale by Spring Boot 4.2.0 are removed**. The Netty (4.2.19) and Tomcat (11.0.25) pins had fallen below Boot's managed 4.2.20 / 11.0.27 and were downgrading them. The Kotlin and Jackson pins now match Boot's own versions, and gRPC is left to Boot's grpc-bom (1.84.1). The logback OWASP suppression is removed now that Boot ships logback 1.6.6.

### Security
- **Tomcat 11.0.29**: CVE-2026-116830 (CVSSv4 8.7), an HTTP/2 initial-connection resource leak that leads to DoS. It affects all versions up to 11.0.27, including Boot 4.2.0's managed version, so the `tomcat.version` override stays until Boot manages ≥ 11.0.29.

## [0.27.2] - 2026-11-29

A MongoDB driver security fix, Spring Boot 4.2, and an accessibility contrast fix.

### Fixed
- **Story detail header meta text now meets WCAG AA contrast** — axe-core 4.14.1 now composites the header's translucent background correctly and flagged `--text-muted` at 3.03:1; it now uses `--text-secondary`.

### Changed
- **Spring Boot 4.2.0, Spring AI 2.1.0, gRPC 1.86.0, Guava 33.8.0, Maven 3.10.2** (#134). Testcontainers artifacts move to their 2.x names (`testcontainers-junit-jupiter`, `testcontainers-mongodb`), versioned by the Boot BOM.
- **Frontend dependency updates** (#135) — including Vite 8.3.8, `@vitejs/plugin-react` 6.3.0, d3-geo 3.1.2, simple-icons 16.38.1, and (dev-only) `@testing-library/jest-dom` 8, Playwright 1.65.1, `@axe-core/playwright` 4.14.1.

### Security
- **MongoDB Java driver 5.15.0** — CVE-2026-129932 (CVSS 9.1), SRV seedlist host-validation bypass. Boot 4.2.0 still manages 5.13.0, so the `mongodb.version` override stays until Boot manages ≥ 5.15.0.

## [0.27.1] - 2026-11-21

Retries for unusable model replies, a higher token ceiling, and dependency updates.

### Fixed
- **Claude Haiku replies cut off mid-JSON** — the 4000-token `openrouter.max-tokens` ceiling also covers hidden reasoning, and on 2026-11-16 Haiku spent 3440 of it reasoning before the reply was truncated (`finish_reason: length`). This was the cause of Haiku's recurring "end-of-input" parse failures. The ceiling is now 8000; OpenRouter reserves more credit per call but bills only tokens used.
- **Unusable replies are now retried** — an empty reply (Grok, 2026-11-18), malformed or truncated JSON, or one where no country resolves now gets the same retries as an HTTP error (up to 3 attempts). The parse-failure counter, and so its Grafana alert, now moves only when every attempt has failed and the source is actually missing from the map.

### Changed
- **Parse-failure logs include `finish_reason`**, so a truncated reply shows as `length` without looking the generation up on OpenRouter.
- **Spring Boot 4.1.2, Spring AI 2.0.2, gRPC 1.85.1** (#128).

### Security
- **minimatch 11.0.9** (via eslint 10.15 / typescript-eslint 8.73, dev-only) — CVE-2026-118764, ReDoS via globparts amplification (Dependabot #37).

## [0.27.0] - 2026-11-15

Gemini now runs through OpenRouter, bringing the Gemini source back to the map.

### Changed
- **Gemini is called through OpenRouter by default** — the direct Google API had been failing since 2026-10-27 with HTTP 402 ("prepayment credits are depleted"), so the Gemini source was missing from the map and NYT callouts fell back to plain headline lists. A new `gemini.route` setting (`openrouter` | `direct`) selects the route for both the Gemini callouts (`google/gemini-2.5-flash:online`) and the NYT summariser (`google/gemini-2.5-flash-lite`). A direct key needs its own billed Google project, which isn't worth it for a demo site; the direct route is kept but off. Gemini callouts are still saved as `GOOGLE_GEMINI`, so history and consensus carry on, and now share OpenRouter's parse-failure alert, full-text logging and cost tracking. The `gemini.*.exhausted` Grafana panels will stay at zero on this route.
- **/method page** — Gemini is now described as using OpenRouter's web search rather than Google Search grounding.

### Fixed
- **Model replies that return the callout list without its `{"items": ...}` wrapper** — the JSON extraction trimmed a bare list to `{...},{...}`, which failed to parse. Gemini returned this shape in local testing; it is now wrapped before binding.

## [0.26.4] - 2026-11-15

Full-text logging for unparseable model responses, and a MongoDB driver security fix.

### Changed
- **Unparseable OpenRouter responses are now logged in full** — alongside the model and generation ID. Parse failures have been dropping a source from the map roughly twice a week (Claude Haiku replies ending mid-JSON, occasional malformed JSON from GPT mini and Perplexity), but Jackson redacts the source from its error and only the first 100 characters were logged, so there was no way to tell what the model actually sent.

### Security
- **MongoDB driver 5.11.1** (overriding Boot's managed 5.8.1) — CVE-2026-18710 (cleartext credential logged at client init), CVE-2026-88032 (reactive CSFLE use-after-free) and CVE-2026-88033 (GridFS query injection). Flagged by OWASP dependency-check only; Dependabot has no mapping for them.

## [0.26.3] - 2026-10-25

OpenRouter resilience and a security dependency sweep.

### Fixed
- **OpenRouter responses discarded when a model returned a bare country name** — perplexity/sonar-pro-search sometimes returned `"country": "Nepal"` instead of the requested object; the call succeeded and was billed, then Jackson refused to bind it and the source vanished from that day's map (four occurrences in two weeks across Perplexity and OpenAI). A bare name is now resolved through `CountryFactory`; an unresolvable name drops just that callout, and a response where none resolve is rejected so the pipeline reports failure rather than a silent "Got 0 callouts". Parse failures are now counted in Prometheus, where previously they bypassed `@Retryable` and were invisible.
- **Release-due check miscounting** — now uses git tags rather than GitHub Releases as the last-release source, and no longer counts the release commit itself.

### Security
- **Jackson 3.1.8 / 2.21.8** — CVE-2026-110879 (NVD 9.2), which had turned the weekly OWASP dependency check red, plus several high-severity jackson-databind advisories.
- **Netty 4.2.17 → 4.2.19** — CVE-2026-75595 (SNI-context bypass), then ~20 CVEs fixed in 4.2.18: HTTP/1 request smuggling, HTTP/2 and HTTP/3/QPACK denial of service, QUIC hostname verification.
- **Tomcat 11.0.25** — CVE-2026-65905, -65637, -65182, -68525.
- **Kotlin 2.4.21** (transitive via Spring AI) — CVE-2026-53914 (NVD 9.8); the legacy `kotlin-stdlib-common` 1.9.10 jar is now excluded.
- **Guava 33.7.2-android** (transitive via gRPC) — CVE-2026-102554.
- **Frontend audit failures** — vite 8.3.5, source-map-js 1.2.2, undici 8.12.3, brace-expansion ^5.0.12 and browserslist ^4.28.8. Individual Dependabot PRs had been deadlocked, each fixing one advisory while the others kept the audit gate red.

### Changed
- **Dependency updates** — Spring Boot 4.1.0 → 4.1.1, Spring AI 2.0.0 → 2.0.1, gRPC 1.84.0, Maven 3.10.0, plus npm group updates (#112, #114, #117, #125) and Maven group updates (#109, #118).
- **OWASP dependency-check** — upgraded to 13.0.0. Suppressions were audited: two added (HdrHistogram has no fix; the logback CVEs need a `SiftingAppender`, which isn't used), and three stale or now-redundant rules removed. Download timeouts were raised so a cold local scan completes on slow links.

## [0.26.2] - 2026-08-13

Closes a public actuator exposure and a CPU-hang in the callout layout algorithm.

### Fixed
- **Actuator endpoints publicly reachable** — nginx's catch-all proxy location forwarded any path to the backend, including `/actuator/prometheus` and `/actuator/health`. Neither Prometheus (which scrapes container-to-container) nor the container healthcheck (which hits localhost) ever needed this to traverse nginx, so `/actuator*` now returns a bare 404 rather than being proxied — a 404 rather than 403 so the path doesn't advertise that anything is there.
- **Layout algorithm could peg a CPU core for 40+ minutes on tight clusters (#101)** — the stage-3 "soft fallback" pass in the exhaustive layout search had no iteration or time bound. Because that pass disables the overlap hard-reject and resets the best-score tracking, branch-and-bound pruning stays weak and the search degenerates toward a raw cartesian product (48^12 ≈ 1e20 for a 12-node cluster) — observed pegging a core for 40+ minutes on production-shaped input before being killed manually. Stage 3 now runs under a 400ms wall-clock deadline and a 500k-combination cap (both overridable), returning the best placement found so far on timeout instead of the old degenerate stacked fallback; clusters over 5 nodes also get a halved per-node candidate cap as a secondary mitigation. A new regression fixture (12 near-coincident points) and test assert termination in ~445ms on the real production default, versus the previous 40+ minutes.

## [0.26.1] - 2026-08-12

Restores the OpenAI news source and stops OpenRouter sources dying early on reserved credit.

### Fixed
- **OpenAI source silently producing no callouts** — `openai/gpt-4o-search-preview` had been removed from OpenRouter's catalogue and was returning 404 "No endpoints found" on every daily run since at least 4 August. Switched to the floating-alias form `~openai/gpt-mini-latest:online` already used by the Anthropic source, so it tracks OpenAI's current mini tier rather than pinning a model that can be retired again.
- **OpenRouter sources failing in ceiling order as credit drained** — OpenRouter reserves credit for prompt + `max_tokens` before running a request, and nothing set `max_tokens`, so each call reserved the model's own maximum (8000 for Perplexity, 64000 for Claude Haiku, 65536 for Grok). That is why Anthropic started failing two days before Perplexity instead of all sources degrading together. Now capped at 4000 (tunable via `openrouter.max-tokens`) — roughly 2.5× headroom over the 604–1616 tokens per call observed in production, since a truncated reply would fail JSON parsing and silently drop the source.
- **OpenRouter exhausted-counter colliding with Gemini's** — `OPENROUTER_GETCALLOUTS_EXHAUSTED` was set to `gemini.getcallouts.exhausted`, so every OpenRouter `getCallouts` failure incremented Gemini's counter. In production this left `gemini_getcallouts_exhausted_total` at 16 with no `openrouter_getcallouts_exhausted_total` series existing at all.
- **Docker build failure when `APP_VERSION` doesn't match pom.xml's `<revision>`** — the dependency-warmup step ran a full `mvn package` before `src/` was copied, leaving a stub jar named after the default revision; the final `cp target/newschart-*.jar` glob then matched two jars and failed. The warm-up now uses `dependency:go-offline`, which produces no build artifacts, and the jar is referenced by exact version.
- **`nanoid` high-severity advisory** — overridden to `^3.3.17` for GHSA-2v37-7h3g-55p8 / CVE-2026-67213 (infinite-loop DoS in `customAlphabet`/`customRandom` at size 0), transitive via `autoprefixer` → `postcss`.

### Changed
- **Dependency updates** — 7 npm dev dependencies including Vite 8.1.5 → 8.2.0 (#98), two Maven gRPC patches (#97), and two GitHub Actions bumps (#99).
- **`.dockerignore` added** — excludes worktrees, `.git` and IDE cruft from the Docker build context.

### Documentation
- **README source table** — filled in the missing Anthropic and xAI rows, so all four OpenRouter-backed sources are now listed.
- **Sitemap** — trimmed verbose comments.

## [0.26.0] - 2026-08-04

Per-route SEO metadata, plus a security-scanning and dependency-hygiene pass.

### Added
- **Per-route page metadata** (#96) — a new `useDocumentMeta` hook sets `<title>`, meta description, canonical link and the Open Graph title/description/url per route, so `/method`, `/credits` and `/accessibility` are no longer indistinguishable from the homepage to crawlers and the static `og:url` no longer points every page back at `/`. The app is client-rendered with no router, so this corrects the document during Google's JS-rendering pass — the practical ceiling for a CSR SPA short of adding SSR or prerendering. All mutations revert on unmount so metadata cannot leak between routes.
- **Sitemap `lastmod` dates** — the three static pages now carry `<lastmod>`, giving crawlers a change signal they previously had to infer. Kept deliberately manual and documented as a maintenance convention in `CLAUDE.md`: a date that moves on every deploy teaches search engines to ignore the field, so it is bumped only when a page's content actually changes. The homepage is intentionally left without one — its content changes daily from the API, and no static date can describe that honestly.

### Fixed
- **OWASP dependency-check NVD cache never being saved** (#89, #93) — the scan re-downloaded the entire NVD dataset on every CI run, making it slow and prone to rate-limit failures. The cache is now saved correctly, and the database is bulk-loaded from the NIST data feeds instead of the rate-limited per-CVE API.
- **Two dead OWASP suppressions** — repaired suppression rules that no longer matched anything (silently widening scan noise), and corrected stale Kotlin notes in the suppression file.
- **Vulnerable transitive dependencies** — `brace-expansion` 5.0.6 → 5.0.7 (CVE-2026-13149, #80), and refreshed stale `netty`/`tomcat`/`micrometer` pins that had drifted behind their managed versions (#90).

### Changed
- **Dependency updates** — 14 npm packages (#85) and two rounds of Maven group updates (#75, #83).
- **Frontend dependency pinning cleaned up** (#88) — removed redundant pins and added a dependabot guard.
- **Mobile settings sheet uses React 19's native `inert` prop** — replaces the manual attribute handling for hiding the closed sheet from assistive tech, with a new a11y test asserting the sheet is inert while closed and interactive once open.
- **Playwright browser now installed by `setup.sh` and the pre-push hook** — a fresh clone could previously pass setup but fail a11y and layout tests on first run.
- **OWASP config** — dropped redundant dependency-check configuration (#95).

### Documentation
- **Story image acquisition options** — new `docs/IMAGE-ACQUISITION-OPTIONS.md` capturing the research into sourcing images for stories: provider comparison, Getty pricing tiers, the finding that Getty's oEmbed endpoint is unauthenticated, and a correction that Getty offers no self-serve API registration route.

## [0.25.3] - 2026-07-13

### Fixed
- **Container unhealthy / `/actuator/health` 503 on live** — Spring Boot 4.0's rewritten `MongoHealthIndicator` probes every database returned by `listDatabaseNames()`, which fails on MongoDB Atlas (`not authorized on local`), turning the health endpoint into a false-DOWN 503 that the new Docker healthcheck (added in 0.25.2) surfaced as an unhealthy container. Temporarily disabled the Mongo health indicator (`management.health.mongodb.enabled=false`) until the upstream fix ships in Spring Boot 4.0.8 — tracked in #78, which covers reverting the workaround after the upgrade.

## [0.25.2] - 2026-07-13

Layout robustness and deploy hardening.

### Fixed
- **Infeasible consensus layouts no longer stack** — replaced the catastrophic fallback (which piled all four consensus callout boxes onto their origins when no non-overlapping arrangement existed, most often in Natural Earth on busy news days) with a staged relaxed/soft fallback plus branch-and-bound pruning. Stage 2 retries with the controls-panel exclusion and obscures-origin filters dropped; stage 3 converts hard rejects to area-scaled penalties and picks the least-overlapping spread, always returning a readable layout instead of a stack. Branch-and-bound pruning cuts search time (~590ms → ~100ms).
- **Map layout jump on load** — the date-strip space (90px) is now reserved optimistically while the available-days fetch is still in flight, so the map lays out once at its final height instead of visibly re-laying out ~0.4s after first paint. Collapses to 0 only for a genuine single-day dataset.

### Changed
- **Deploy** — added a healthcheck to the newschart compose service.

## [0.25.1] - 2026-07-09

### Fixed
- **Ferrtrap 404s** — `/ferrtrap/stamp` was 404ing because `proxy_pass` with a variable upstream (required for Docker DNS re-resolution) disables nginx's automatic location-prefix stripping, so the full `/ferrtrap/` prefix was being forwarded to ferrtrap, which only routes `/stamp`. Added an explicit `rewrite` to strip the prefix before proxying.

## [0.25.0] - 2026-07-09

Frontend error visibility and critical security patching.

### Added
- **Frontend error reporting via ferrtrap** — uncaught render errors (via a new `ErrorBoundary`) and global window errors/rejections are now posted to the ferrtrap sidecar, so production JS errors are logged and surfaced in Prometheus instead of vanishing silently. Added `?ferrtrap_test=1` URL param to trigger a synthetic error for verifying the pipeline in prod.

### Fixed
- **Critical CVSS 9+ vulnerabilities** — bumped Spring Boot to 4.0.7 (fixes Spring Framework gadget-deserialization CVE-2026-41855, CVSS 9.8) and overrode Netty to 4.2.15.Final and Tomcat to 11.0.23, closing a DNS cache-poisoning CVE (CVSS 10.0) and further Tomcat CVEs (CVSS 9.1)
- **Credits page** — corrected Umami license as self-hosted AGPL v3, not commercial

## [0.24.1] - 2026-07-02

### Changed
- **Analytics** — Umami tracking now points at a self-hosted instance instead of the cloud-hosted one
- **Dependabot** — updates grouped into one PR per ecosystem, reducing PR noise
- **Credits page** — credits `world-countries-centroids` (MIT) as the source of country centroid/affiliation data
- **Mobile consensus chip** — now shows the selected provider's focus (e.g. "Consensus · Perplexity focus · N stories") instead of just the story count

## [0.24.0] - 2026-07-01

Mobile consensus view UX pass.

### Added
- **Mobile consensus view story list** — dedicated story list layout for consensus view on mobile, with a map gap fix
- **Highlight section in mobile settings sheet** — surfaces highlight source selection within the mobile settings sheet

### Changed
- **Mobile consensus chip size doubled** — larger tap targets for easier interaction on touch devices
- **Desktop callout placement** — excludes the top-right controls-panel area so callouts no longer overlap it
- **/method and /accessibility pages** — consensus view documented as default, updated model descriptions and factual fixes, reordered a11y test descriptions by impact

### Fixed
- **Mobile consensus map blur** — removed blur effect behind the story inspector on mobile
- **Nginx reload path** — corrected compose file path used in the deploy workflow
- **Pre-push backend tests** — API key env vars stripped to match CI environment

## [0.23.1] - 2026-06-27

### Fixed
- **OpenRouter API key** — defaults to empty string when env var is unset, so tests run without requiring `OPENROUTER_API_KEY`

## [0.23.0] - 2026-06-26

Observability, credits, and backend housekeeping.

### Added
- **OpenRouter call cost metadata** — cost per call now stored as metadata for OpenRouter API requests
- **Key metrics dashboard** — added Claude and xAI rows; fixed `gen_ai_system` label
- **Version baked into JAR** — Spring Boot JAR now reports release version via Maven `revision` property

### Changed
- **Credits page** — added xAI Grok, Anthropic Claude, Docker, and Hetzner; renamed section to "Infrastructure & Cloud Services"
- **Grafana dashboard deploy** — switched to rsync file provisioning (no API calls required)
- **README** — replaced day view screenshot with consensus view screenshot

### Fixed
- **Nginx upstream resolution** — fixed using Docker DNS resolver variable
- **Grafana datasource UID** — corrected in dashboard JSONs
- **`FindCalloutFiltered`** — uses `Instant` instead of `Date` (cleaner, tests fixed)

### Housekeeping
- Removed unnecessary `@Autowired` annotations on single-constructor beans

## [0.22.0] - 2026-06-24

Header polish and UX refinements.

### Added
- **Strapline in header** — "World news. AI sources." displayed below the header brand badges

### Changed
- **Unavailable highlight sources hidden** — source options that aren't available for the selected day are now hidden rather than disabled
- **Date removed from mobile info strip** — date is now shown only in the header badge, not duplicated in the strip below the map

### Fixed
- **Stale `selectedDate` dependency** — removed from `mobilePillLabel` `useMemo`, preventing stale renders on mobile

## [0.21.1] - 2026-06-22

Infrastructure and cost optimisation.

### Changed
- **Cheaper AI models for Anthropic and xAI** — switched to `claude-haiku-latest` (was Sonnet) and `grok-4.3` (was grok-4.20) to reduce API costs
- **Nginx moved to shared infrastructure** — newschart compose no longer manages its own nginx; uses the shared homelab nginx reverse proxy instead

## [0.21.0] - 2026-06-20

Claude and Grok in the frontend; consensus view polish and deploy infrastructure.

### Added
- **Claude and Grok sources in frontend** — Anthropic Claude and xAI Grok now appear as source badges and highlights in the consensus view
- **Maintenance page on 502/503** — users see a friendly maintenance page during backend restarts rather than a raw error
- **Single-source chip skips event inspector** — clicking a single-source consensus chip goes directly to the story detail modal

### Fixed
- **Story detail meta label contrast** — improved contrast to meet WCAG AA
- **Event inspector source labels** — short names used (e.g. "Gemini", "Claude", "NYT") instead of full names
- **MongoDB database name** — corrected to `newschart-prod` in production

### CI
- Switched deploy from JAR + systemd to Docker Compose on Hetzner via Tailscale
- Added `skip_build` input to deploy workflow for manual redeploys without rebuild

## [0.20.1] - 2026-06-19

Docker image and local compose setup.

### Added
- **Dockerfile** — multi-stage build bundling frontend into Spring Boot JAR
- **GitHub Actions docker-publish workflow** — publishes to `ghcr.io` on version tags
- **docker-compose `app` profile** — `docker compose --profile app up` runs the full stack locally

### Fixed
- **SPA routing** — `PathResourceResolver` fallback serves `index.html` for non-API routes when running from JAR
- **`SourceBadge` unknown-source guard** — renders empty rather than crashing on unrecognised source values

## [0.20.0] - 2026-06-19

Claude and Grok news sources enabled (backend only); consensus display hardened against unknown sources.

### Added
- **Claude and Grok news sources** — backend now ingests from Claude (Anthropic) and Grok (xAI) in addition to existing sources; no frontend changes required

### Fixed
- **Consensus display: unknown-source guard** — `pickDisplayCallout` prefers known sources over unknown in its fallback; `SOURCE_META` accesses in `StoryCalloutList` aria labels use optional chaining to avoid runtime errors when a new source arrives before a frontend release

### Security
- `undici` updated to address a vulnerability flagged by npm audit

## [0.19.0] - 2026-06-18

Consensus view polish — interaction refinements and visual consistency (#52 CP7).

### Added
- **Date in Event Inspector modal header** — the selected day is shown in the modal header alongside the story title
- **Date in brand badge** — the currently selected date is displayed in the header brand badge
- **Click affordance on callouts and chips** — cursor and hover styles make clickable elements discoverable; callout box render path unified

### Changed
- **Desktop source selector sections** — controls grouped into labelled sections (View / Highlight / Map) for clarity
- **Consensus view colour scheme** — reverted to blue, matching the by-source view for visual consistency
- **Chip colour tracks callout expand state** — chip accent colour updates when its associated callout is expanded
- **CSS colours abstracted to custom properties** — all colour values centralised in `:root` for maintainability

## [0.18.0] - 2026-06-17

Consensus view — see how multiple news sources cover the same story.

### Added
- **Consensus view** — new map mode showing stories reported across multiple sources; callouts display source badges (filled = present, grey = omitted) with a consensus score ranking (#52 CP2)
- **Tiered consensus layout** — single-source exclusives shown as chips to complement consensus callouts; single-story country markers treated as obstacles to prevent overlap (#52 CP3)
- **Brand icons in consensus callouts** — source letter badges replaced with recognisable brand icons (#52 CP4)
- **Event Inspector modal** — click a consensus callout or chip to see per-source headlines for that story (#52 CP5)
- **Consensus context banner** — highlight-active cue and high-divergence framing shown when a source highlight is active (#52 CP6)
- **Absent-source handling** — sources not present on the selected day show a disabled highlight radio with a date tooltip; highlight auto-resets (#52 CP6)
- **`BACKEND` env var** — override dev server proxy target for local development against the live backend

### Changed
- **Method page** — new consensus-view subsection explaining multi-source grouping and ranking
- **Country name shortening** — long country names (e.g. "Democratic Republic of the Congo") shortened in callout box titles and markers

### Fixed
- Lint errors (unused imports, effect setState, stale dependencies)

### Security
- `@babel/core` updated to 7.29.6+ to address GHSA-4x5r-pxfx-6jf8 (#56)
- OWASP dep-check fail threshold raised from 7 to 9

### CI / Test
- a11y suite always builds fresh (`reuseExistingServer=false`)
- a11y tests split: map tests always run; static-page tests only when relevant files change
- Pre-push hook optimised: `vitest --changed` and conditional a11y
- CI preflight waits for pending checks instead of failing immediately; excludes own check run

## [0.17.0] - 2026-06-16

Map engine replacement, heatmap resilience, performance improvements, and API groundwork for the consensus view.

### Added
- **Heatmap error state** — the heatmap view now surfaces an error message when the `statsAllCallouts` fetch fails, instead of silently showing an empty map (#51)
- **HeatmapCountryModal: error state and retry** — the modal shows an error with a retry button if its callout fetch fails (#49)
- **API: source-optional callouts** — `calloutsForDay` and `availableDays` now accept an optional `source` filter; omitting it returns data across all sources. Backwards-compatible with existing usage. Groundwork for consensus view (#52)
- **CI: daily release-due check** — automated daily workflow flags when unreleased changes have been pending too long
- **CI: gate preflight on deploy** — deploy workflow now validates CI status before proceeding

### Changed
- **Map engine: react-simple-maps → d3-geo + topojson-client** — replaces the react-simple-maps wrapper with direct use of d3-geo and topojson-client; removes one dependency layer and gives full control over projection and rendering
- **Bundled world topology** — `countries-110m.json` is now served locally, eliminating the jsDelivr CDN dependency (#53)
- **Resilience: story summary retries** — Gemini gateway and OpenRouter gateway both now retry on transient failure during story summarisation and callout fetch
- **Deploy workflow hardened** — step timeouts and backup verification added; smoke test expanded to verify the frontend response, not just one API endpoint
- **Method page** — NYT country selection logic described in detail; specific AI model version removed from docs
- **Credits page** — OpenRouter moved to the Backend section; Cloudflare added; license attributions corrected (npm audit → Artistic 2.0, NYT RSS link, ISC badge color)

### Performance
- **Map code splitting** — map bundle split into a separate chunk; CDN fonts preconnected; `font-display: optional` applied to reduce render-blocking
- **Lazy-loaded static pages** — Credits, Method, and Accessibility pages are now lazy-loaded; favicon reduced 257 KB → 15 KB

### Accessibility
- `<main>` landmark elements replace `<div>` wrappers across all pages

### Fixed
- Day-view country highlights no longer appear during heatmap error/loading state

### Security
- Micrometer version pinned to address CVE-2026-40983

### Build
- Vite 8.0.14 → 8.0.16, Vitest 4.1.7 → 4.1.8
- CI: link-check exclusions for vitest.dev and eslint.org (connection resets)
- CI: fall back to latest `v*` git tag when no GitHub Release exists

## [0.16.0] - 2026-06-05

Resilience improvements: Gemini retries with backoff, frontend auto-recovery on backend outage, and a new Grafana retry exhaustion panel.

### Added
- **Gemini API retries** — transient failures (network blips, brief service interruption) are retried at 30s and 90s before giving up
- **Frontend auto-recovery** — the app now recovers automatically when the backend becomes available after an error, without requiring a manual page reload
- **Grafana: retry exhaustion panel** — key-metrics dashboard now tracks when all Gemini retries are exhausted
- **CI: `workflow_dispatch` trigger** — backend and frontend CI workflows can now be triggered manually from the GitHub UI

### Changed
- Dependabot version update frequency reduced to monthly (less noise)
- Pre-push hook now gates on backend tests passing before allowing pushes
- lychee link-check CI: retries increased and wait-time added to reduce flaky failures

### Performance
- `logo192.png` replaced with `logo48.webp` — reduces image weight by 97% (22 KB → 0.7 KB) with negligible visual difference at 48×48

### Fixed
- Redirected links in Credits and Method pages updated
- CI test output noise cleaned up
- Broken test: `MeterRegistry` bean missing from test context

### Build
- `actions/cache` bumped from v4 to v5
- Vite 8.0.13 → 8.0.14, Vitest 4.1.6 → 4.1.7, ESLint 9.39.4 → 10.4.1, `typescript-eslint`, `@types/node`, `react`/`@types/react` dependency bumps

## [0.15.1] - 2026-05-22

CI link-checking, broken link fixes, and sitemap update.

### Added
- **Link-check CI** — post-deploy workflow scans the live site for broken links via lychee; weekly workflow scans frontend source files. Bot-blocking domains are excluded. Both run on `workflow_dispatch` for manual triggering. Lychee credited on the Credits page.

### Fixed
- Broken credits link in README now points to the live site
- vitest-axe GitHub link updated to current repo owner (chaance)

### Docs
- `/accessibility` added to sitemap

## [0.15.0] - 2026-05-21

Accessibility statement, shared header/footer on static pages, and observability improvements.

### Added
- **Accessibility statement page** (`/accessibility`) — WCAG commitment, what's been done, known limitations, and contact link
- **Shared header and footer** — `/accessibility`, `/credits`, and `/method` now share a consistent header (with nav links) and footer
- **Credits: Security section** — acknowledges OWASP dependency-check, npm audit, and Dependabot
- **Metrics dashboard** — error/warning log panels added to key metrics dashboard

### Fixed
- Contrast ratios on Accessibility page corrected to meet WCAG AA
- `<header>` replaced with `<div>` in static page content sections (a11y fix)
- Credits page now responsive on mobile
- Backend: paged callout response wrapped in `PageResponse` (fixes log warning)

### Build
- Autoprefixer added — CSS vendor prefixes are now generated automatically, which is more robust than relying on manual declaration ordering

### Tests
- Playwright axe coverage extended to static pages, modals, and mobile sheet; two WCAG violations fixed

## [0.14.3] - 2026-05-21

Mobile map rendering fix (production build).

### Fixed
- The 0.14.2 fix worked in dev but not in the production bundle: the CSS minifier dropped the unprefixed `backdrop-filter`, keeping only `-webkit-backdrop-filter`, which Android Chrome ignores — so the map corruption persisted on affected devices. Reordered all `backdrop-filter` declarations (prefixed first, standard last) so the minifier preserves both. Verified against the production build on-device.

## [0.14.2] - 2026-05-21

Mobile map rendering fix.

### Fixed
- Restore mobile map rendering on affected GPUs. The callout box's `backdrop-filter` was incidentally forcing the SVG `<foreignObject>` compositing path that some mobile GPUs require; its removal in 0.14.1 caused full-map rasterization corruption on those devices (e.g. Samsung/Android Chrome). Re-added the filter while keeping the opaque background, so the 0.14.1 connector bleed-through fix is preserved.

## [0.14.1] - 2026-05-19

Callout rendering fix.

### Fixed
- Callout boxes are now fully opaque, hiding connector-tail bleed-through behind the box

## [0.14.0] - 2026-05-19

Mobile completeness and backend cost fix.

### Added
- **Mobile Story List** — scrollable story list below the date strip in Day View; tap any story to open the detail modal
- **Mobile Coverage List** — top 20 countries by story count in Coverage Map view; tap to open the country drill-down modal as a bottom sheet
- **Contact footer link** — opens a modal with GitHub Issues (primary) and LinkedIn links on both desktop and mobile
- Mobile pill now shows story count and date range (mirrors desktop legend)

### Changed
- Mobile nav links moved to a fixed footer; controls bar simplified to source/view pill only

### Fixed
- Backend now skips re-fetching today's news if callouts already exist — prevents redundant AI API calls on app restart or redeployment

### CI
- OWASP NVD dependency-check data cached between runs (faster CI)
- OWASP scan rescheduled to Wednesday 02:00 UTC
- OSS Index migrated to Sonatype Guide API

### Security
- Tomcat bumped/pinned to patch CVE-2026-41293, CVE-2026-43512, CVE-2026-43515

## [0.13.0] - 2026-05-18

Mobile navigation redesign and SEO groundwork.

### Added
- **Mobile navigation**: brand moves to a top banner; hamburger in the banner opens the settings panel
- `robots.txt` and `sitemap.xml` for search engine indexing

### Changed
- UI strings centralised in `constants.ts` to prevent label drift between components

### Fixed
- Mobile status pill label corrected to "Coverage Map" (was "Story Counts")
- Heatmap legend pill now shows the short source name instead of the full name

### Build
- Vite upgraded to ^8, Vitest to ^4
- Dev dependency bumps: `@types/node`, `@vitejs/plugin-react-swc`, `@testing-library/react`, `eslint-plugin-react-refresh`

## [0.12.0] - 2026-05-15

Coverage Map interactivity: country hover, drill-down modal, and UI polish.

### Added
- **Country hover** in Coverage Map mode (desktop only) — border highlight and tooltip showing flag, country name, and story count
- **Country drill-down modal** (desktop only) — click any country in Coverage Map mode to open a paginated list of stories for that country and source (`/api/news/calloutsForSourceAndCountry` endpoint)
- Coverage Map status pill now shows the total story count across all countries, with dividers between sections

### Changed
- Natural Earth is now the default map projection
- View mode toggle labels updated to **Day View** / **Coverage Map**

### Fixed
- Focus outline removed on map country click
- Mobile status pill: date hidden in Coverage Map mode; always shows two elements (source + count)

### CI
- Deploy rollback step skipped if the backup step never ran (prevents spurious failure when deploy aborts before touching production)

## [0.11.1] - 2026-05-14

Fix heatmap not loading on page reload when Story Counts mode was saved in localStorage.

### Fixed
- Heatmap stats are now fetched on mount when `viewMode` is restored as `'heatmap'` from localStorage; previously the map rendered blank with no choropleth colouring

## [0.11.0] - 2026-05-14

Story Counts heatmap debut: inferno colour scale, legend pill, normalised scale, and cache fixes.

### Changed
- **Story Counts** (formerly Heatmap) mode renamed; mode toggle labels updated to "Daily" / "Story Counts"
- Heatmap colour scale replaced with inferno-inspired multi-stop RGB gradient (dark red → vivid orange) with sqrt scaling so low-count countries are visually distinct from the background
- Colour scale normalised across all sources so the same colour represents the same count globally
- Low-count countries are static; mid/high-count countries show a two-tier subtle pulse animation

### Added
- Legend pill overlay (same position as date timeline) showing source name, date range, and a dynamic gradient bar reflecting the colour range in use

### Fixed
- Backend `calloutsForDay` no longer caches empty results, preventing cache poisoning when data hasn't loaded yet
- Frontend no longer caches empty callout responses from the API

## [0.10.2] - 2026-05-14

Fix heatmap stats aggregation StackOverflowError.

### Fixed
- `findStatsFromAllCallouts` MongoDB aggregation used malformed `{$count}` expression in `$project` stage, causing a `StackOverflowError` on every call to `/api/news/statsAllCallouts`

### Tests
- Added integration tests for `calloutStatsAllCallouts` including a regression test that reproduces the aggregation bug
- Suppressed `BasicFetchSchedulerService` startup in all `@SpringBootTest` classes to prevent costly AI pipeline calls during test runs

## [0.10.1] - 2026-05-13

Hotfix: hide heatmap toggle until backend aggregation bug is resolved.

### Fixed
- Day View / Heatmap radio buttons temporarily hidden; view mode hardcoded to Day View to prevent 500 error and blank-screen crash on heatmap selection

## [0.10.0] - 2026-05-13

Heatmap view mode.

### Added
- **Heatmap view mode** — Day View / Heatmap radio toggle above the source selector (desktop + mobile). Heatmap colours countries by story count using a cool-blue → orange HSL scale with glow; date timeline and callout boxes are hidden in this mode. View mode persisted in `localStorage`.
- `/api/news/statsAllCallouts` endpoint returning per-country story counts across all stored callouts
- Vite, Vitest, and ESLint credited on the Credits page

## [0.9.3] - 2026-05-12

Brand badge, layout spacing, and Gemini model fix.

### Added
- NewsChart brand badge on the map (top-left corner)

### Changed
- Minimum callout distance increased 80→95 for better visual breathing room
- Footer links reordered to: How it works · Credits · GitHub

### Fixed
- Gemini news source switched back to `gemini-2.5-flash` (with search grounding) after `gemini-2.5-flash-lite` lost grounding support
- `scoreOriginProximity` no longer penalises a callout's own origin point

## [0.9.2] - 2026-05-12

Layout algorithm refinement and pipeline robustness.

### Changed
- Callout layout algorithm now uses a 16-way direction grid (was 8), letting connectors
  thread between neighbouring boxes; connector-through-box penalty raised 300→700 so it
  ranks above a crossing. Clears the live Gemini fixtures that previously failed
- Deploy workflow sped up: merged Maven invocations and faster smoke-test polling

### Fixed
- Strip trailing markdown fences from LLM JSON responses (OpenRouter gateway)

## [0.9.1] - 2026-05-11

Analytics and layout algorithm test harness.

### Added
- Umami analytics tracking across the frontend: source/projection changes, date navigation
  (keyboard, slider, arrow, chip), callout clicks, modal close, nav link clicks,
  API load success/failure with duration, and error dismissal
- Umami credited in Credits page
- Automated test harness for the callout layout algorithm:
  - Vitest unit tests with an independent geometry evaluator (checks overlap, out-of-bounds,
    connector-cross, connector-through-box, origin-obscured)
  - 13 fixtures: 11 handcrafted (including edge cases) + 2 live captures from production
  - 9 viewport presets (desktop FHD, laptop, tablet, phone variants)
  - `scripts/run-layout-tests.mjs` CLI with filtering, JSON report, and Playwright screenshots
  - `scripts/export-callouts.mjs` helper to seed live fixtures from the API
  - `npm run test:layout` alias
- Layout test suite documented in README and Method page

## [0.9.0] - 2026-05-11

Method page and infrastructure hardening.

### Added
- "How it works" Method page explaining the NewsChart pipeline (AI, RSS, geo-tagging, layout algorithm)
- Footer link to the Method page
- CORS policy as a defence-in-depth layer

### Changed
- Java package renamed to `uk.rossarnold.newschart` now that the project has its own domain ([newschart.rossarnold.uk](https://newschart.rossarnold.uk))
- Deploy host moved to a GitHub Actions secret
- Simplified JSON extraction from Gemini model responses

### Fixed
- Prometheus self-scrape port corrected to 9091

## [0.8.1] - 2026-05-10

CI hardening and Vite 8 compatibility fix.

### Fixed
- Pinned Vite back to ^7 — Vite 8 switched to rolldown, causing TS type incompatibility with Vitest 3 and breaking CI builds

### Changed
- Frontend CI now runs `tsc -b` (via `npm run build`) so type errors are caught before the deploy pipeline
- Frontend CI switched from `npm install` to `npm ci` to ensure version resolution matches the deploy pipeline exactly

## [0.8.0] - 2026-05-10

Mobile UX improvements and health monitoring.

### Added
- GitHub Actions health check workflow running every 4 hours

### Changed
- Callout boxes are now fully tappable/clickable (previously only the headline header triggered the detail overlay)
- Mobile layout: callout detail text hidden, headline and country name/flag enlarged for readability on small screens
- Mobile controls (settings toggle, GitHub/Credits links) relocated below the map into a dedicated bar, preventing overlap with callout boxes

## [0.7.1] - 2026-05-10

Dependency maintenance and CI hardening.

### Changed
- Vite upgraded from 7.3.3 to 8.0.11
- Spring AI BOM upgraded from 2.0.0-M5 to 2.0.0-M6
- eslint-plugin-react-hooks upgraded from 5.2.0 to 7.1.1
- jsdom upgraded from 25.0.1 to 29.1.1
- @types/node upgraded from 22.x to 25.6.2
- actions/upload-artifact upgraded from v4 to v7

### Fixed
- ESLint errors introduced by upgraded lint rules

## [0.7.0] - 2026-05-10

Security hardening, credits page polish, and CI improvements.

### Added
- Weekly OWASP dependency check CI workflow
- Post-deploy smoke test verifying DB connectivity; automatic jar rollback on failure
- Frontend rollback on deploy failure (alongside existing jar rollback)

### Changed
- Credits page: expanded entries, improved typography, licence badges, back link, accessibility fixes

### Fixed
- Netty upgraded to 4.2.13.Final to address CVE
- gRPC version override added for CVE-2026-33186

## [0.6.0] - 2026-05-08

Build tooling modernised, test coverage expanded, and monitoring improved.

### Added
- Dependabot configured for Maven, npm, and GitHub Actions dependency updates
- Apple touch icon and corrected PWA manifest icons
- Integration tests: CalloutService (Testcontainers), NytRssParserService, TopCountryHighlighter

### Changed
- Frontend build migrated from Create React App to Vite; test runner migrated from react-scripts to Vitest
- AI prompt updated to apply editorial judgment and actively counter regional or media bias
- Grafana dashboard: split AI metrics section by provider; fix avg/max latency display; add time-range labels to panel titles
- README fully rewritten with accurate architecture overview and tech stack
- Backend logging improved in NytRssParserService (no functional change)

### Fixed
- d3-color ReDoS vulnerability (CVE) resolved via dependency override
- Several low/moderate npm audit advisories resolved

## [0.5.1] - 2026-05-07

### Fixed
- **Backend**: LLM response parsing hardened by introducing a minimal `LlmCallout` DTO containing only the fields the model should populate. This prevents OpenRouter-backed models from setting fields outside their remit; also applied to the Gemini path as a precaution.

## [0.5.0] - 2026-05-07

Multiple new news sources, dark map theme, keyboard navigation, and layout improvements.

### Added
- Perplexity and OpenAI (via OpenRouter) as selectable news sources — both support native search, no RSS feed required
- Selected news source persisted across sessions via localStorage
- Keyboard navigation for timeline (left/right arrow keys); disabled when story detail overlay is open

### Changed
- News source order: Gemini → Perplexity → ChatGPT → NYT, with Gemini as default
- Removed Equal Earth projection, leaving only Mercator and Natural Earth
- Map restyled with dark theme and frosted-glass callout boxes
- Callout layout algorithm improved: fewer connector crossings, better angular spread
- NYT RSS service classes renamed for consistent prefix (backend)
- NYT RSS ingestion adds retries with backoff on failure (backend)
- Backend migrated to Spring Boot 4 `HttpExchange` API

## [0.4.0] - 2026-04-10

Time travel feature and UI refresh — users can now browse historical news days via a date slider (desktop) or chip strip (mobile), with a restyled map interface.

### Added
- Time travel date slider to browse historical news days (desktop + mobile)
- Available days API endpoint (`/api/news/availableDays`)
- NewsChart Key Metrics Grafana dashboard
- Frontend API response caching for faster source switching

### Changed
- UI restyled: sepia-toned callouts for historical dates, violet controls, blue map country highlights
- Removed equirectangular projection option (layout compatibility issues)
- Prometheus container moved to port 9091 to avoid default port conflict in Docker
- Datasource UIDs stripped from Grafana dashboards for prod portability

### Fixed
- Callout layout for tightly-clustered projections

## [0.3.0] - 2026-04-08

Observability and monitoring infrastructure added to the production stack.

### Added
- Spring Boot Actuator and Micrometer Prometheus registry for JVM metrics exposure
- Docker Compose monitoring profile with Prometheus, Grafana, and node-exporter (opt-in via `--profile monitoring`)
- Grafana dashboard provisioning: JVM Micrometer dashboard pre-wired with Prometheus datasource
- `grafana-watcher` sidecar for dashboard-as-code workflow — polls Grafana API and exports changes as JSON
- GitHub Actions workflow to push production-tagged Grafana dashboards to live server via Tailscale

### Changed
- Verbose log statements in Gemini and NYT RSS services downgraded from INFO to DEBUG
- CI workflows scoped to branch pushes only, preventing duplicate runs on tag pushes
- Improved README with project description and tech stack overview

## [0.2.0] - 2026-04-07

Internal deployment — running on production server (not yet publicly accessible) with daily automated news updates.

### Added
- Daily background scheduler for automatic news fetching
- Manual trigger option for deploy-to-live workflow

### Changed
- Jar version now set from git tag in deploy workflow
- MongoDB URI picked up automatically from environment variable

### Fixed
- Unused BOX_HEIGHT constant removed from layout utilities

## [0.1.0] - 2026-04-06

Initial release of NewsChart — an interactive world map that displays top news stories as geo-tagged callouts.

### Added
- Full-stack application with Java Spring Boot backend and React TypeScript frontend
- News ingestion pipeline processing New York Times RSS feeds
- AI-powered news summaries and geo-tagging via Google Gemini integration (Spring AI)
- Interactive world map using react-simple-maps with four selectable projections
- Exhaustive candidate enumeration layout algorithm for optimal callout placement (PFLP-based)
- Story detail overlay for expanded reading
- Country highlighting with flags on active news countries
- Multiple news source support (NYT RSS, Gemini AI-generated)
- MongoDB persistence with daily deduplication
- Background scheduler for automated news fetching
- Simple caching at service level
- Playwright screenshot test framework for layout validation
- GitHub Actions CI for backend and frontend
- Tag-triggered deploy-to-live workflow
- OWASP dependency vulnerability scanning
