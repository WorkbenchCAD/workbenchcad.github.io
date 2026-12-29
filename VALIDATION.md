## Placement-check feedback — December 29, 2026

- Remote main 54f24b1 (PR #26) has no open PRs at baseline. Verified each of the 17 modified remote-main blobs against the staged previous release before reproducing its entire tree in an isolated worktree. Original checkout and its pending local files were preserved.
- All required local checks passed: 162 numerical geometry targets, 162 Boolean cross-sections, 102 model schedules, seven build-boundary tests, app JS syntax, regression and advanced lab, 45 public pages and 507 internal links, 76 interactive routes, ten projects, old v1 backups and stale-tab protection, support pages and diff whitespace.
- New synthetic assertions cover 12 steps with one visible question, progress/answered count, navigation boundaries, back/retake, blank and invalid answers, all-correct and skipped scores, recommendation and unchanged learning state/storage. Questions remain original and software-neutral. No actual native CAD or learner effectiveness inference.
- Added real-browser regression for interactive answers, backtracking, a skipped numerical answer, retake, progress preservation and four viewport widths. Playwright could not launch because its Chromium executable is missing, so candidate browser/keyboard and visual review remain pending. Existing production desktop/mobile observations apply only to PR #26, not this candidate.

## Learning experience polish — December 28, 2026

- Verified remote main f7fbfed against the local baseline, successful main quality; no open PRs. Production light and dark theme colors previously verified.
- Geometry: 162 signed-prism targets, 162 Boolean cross-sections, 102 static model schedules; 7 public boundary tests and legacy/advanced regression passed. Public build: 45 pages, 507 internal links, 76 unified routes, ten projects, old v1 backup and storage guard.
- Synthetic tests cover first-volume answers (including empty and nonfinite inputs), first-volume persistence, review due dates and successful rescheduling, v1 missing-field defaults and rejected invalid values, guided routing, exact concept/project links and light/dark contrast. Native CAD dimensions and user retention are not claims established by these tests.
- Real browser test attempted; Playwright could not launch because installed Chromium/headless shell was missing. Candidate visual, responsive, keyboard and offline update verification remain pending. No actual learner data used, no deployment.

## White/blue visual polish — December 28, 2026

- Baseline main b16e162; no open maintenance PRs; baseline main CI succeeded; production HTTP 200.
- 162 geometry reference targets and Boolean checks; 102 legacy schedules; 7 build-boundary tests; all app JS syntax; legacy, advanced lab and assembly regression suites passed.
- Clean build: 45 public pages, 547 internal links, 76 runtime routes; legacy import, backup, storage guards and support pages passed. No grading or geometry change.
- New assertions: 24 light/dark contrast token pairs meet selected 4.5:1 text or 3:1 control targets; all 40 lesson pages have exactly one initial practice jump, no transfer/explanation jumps before an attempt, one lesson footer, both assessment forms, and an optional tools disclosure. Correct practice/transfer feedback has no redundant navigation; incorrect feedback links to its explanation. Unit review/project exact lesson links and subsequent recommendations remain tested.
- Updated synthetic browser test for the natural scroll flow and both theme backgrounds. Playwright failed to launch because Chromium's executable is absent. Actual visual, viewport, keyboard and offline review remain pending; token contrast is not a full accessibility audit. No release or outreach performed.

## Guided learning experience — December 28, 2026

- Baseline main 5b109a3, no open PRs returned, main quality workflow succeeded, production HTTP 200.
- Geometry: 162 reference targets, 162 independent Boolean checks, 102 legacy static schedules. Seven public boundary tests; all app JavaScript parsed; legacy/advanced regression suites passed.
- Clean public build: 45 HTML pages, 547 internal links, 76 unified routes, 10 CAD projects, support pages, backup compatibility and stale-tab/import guard passed.
- New VM assertions: fresh learner starts at C01; correct practice offers transfer; correct transfer marks C01 checked and links C02; resume and recommended next are distinct; exactly one recommended curriculum row; no per-row Not started or goal subtitles; each unit-review result and each project maps to exact concepts. No changes to content or grading.
- Added tests/guided_learning.py for actual browser flow and 33 responsive/dark checks. Browser launch failed because the installed Chromium launcher points to a missing executable; the Playwright-bundled binary is also unavailable. Layout, keyboard interaction, visual screenshots and browser/offline verification remain pending. No native CAD verification or learner effectiveness claim.

## Ground-up page measurement replacement — December 28, 2026

Reviewed current main c3a0b64 and merged #20. The actual returning Workbench page was still v9 after the successful v10 deployment; navigating away and back released the old worker and exposed v10's fresh consent prompt. The signed-in previous stream still showed no data in the last 48 hours. No new account settings or history were changed.

Removed the three retired analytics runtime files from the proposed release, replaced them with one direct-tag client and frame with new names, eliminated the GTM loader, and replaced in-course runtime tests. The new opt-in gates the frame and signals analytics consent; an isolated in-memory cookie surface and per-page identifier prevent persistent analytics cookies or access to learner records. Previous declines survive the reset. No additional destination or advertising. Offline cache revision and consent asset names are changed, but existing tabs must still release the old worker normally.

Local Node v24.24.0 focused synthetic checks passed (fresh/declined/legacy preferences, sandbox-parent authentication, canonical route, one request loader, separate consent signal, memory-only cookies, service-worker paths), all changed JS syntax checks passed, changed Python files compile, and the nine build-boundary unit tests passed. Full repository build, geometry tests and hosted CI remain unverified in this checkout. Live Google tag behavior, actual GA4 reporting and privacy review are acceptance gates; no claim of delivered measurement or production release is made.

## GA4 investigation — December 28, 2026

The [deployed base 3e0206a](https://github.com/WorkbenchCAD/workbenchcad.github.io/actions/runs/52227559604) matched the direct production responses byte for byte on the homepage, debug homepage, lesson index, worker, local client and both frame assets. The earlier browser loaded an older homepage without workspace-tools.js, the consent client or frame permission.

**Worker reproduction.** Rebuilt the pre-analytics 8af11f4 release from 229 verified build inputs. In isolated Chrome 159, a loopback server with a 600-second HTTP cache lifetime served v5, v6 and v8 in turn. The new v6 worker populated its cache from still-fresh v5 HTML. The missing client persisted after v6 activated. Version 8 requested the shell and client afresh, restored both missing scripts and the CSP, kept a synthetic marker and rendered C01 offline with a saved decline. Open tabs waited for normal worker activation.

**Collection reproduction.** In a fresh profile the deployed homepage loaded the v6 client, opaque frame and real Google tag over HTTPS. No collection request followed opt-in. In PR #18 at 0df19a6 the event callback also fired with zero requests. Chrome paused at a sandbox SecurityError on the Google tag's cookie read. The loader also skips writing cookies in a null origin. No standard-path CSP block or GTM container request occurred. Client IDs, cookie-domain settings, memory-only storage and consent updates alone failed. Storage denial plus a read-empty cookie surface with the previous command order could emit a view for the frame. Queueing the js timestamp before default consent, then config with automatic views off and one explicit event, yielded one canonical page view. The library is loaded only after opt-in. Both the parent and native storage remain inaccessible.

**Separate collector evidence.** The local builds were served by browser interception at the canonical URL using fresh synthetic profiles. The tag and the following two collector responses were live, external HTTPS traffic. Request checks matched POST /g/collect, v=2, tid=G-4WFLY7LMW2, en=page_view, the public page URL, title Workbench CAD, G100 and an empty referrer. No user ID, learner fields, private query or fragment was sent.

| UTC | Path | Result |
|---|---|---|
| 06:06:38 | /learn/c01/ | Diagnostic candidate, debug flag present, HTTP 204, TLS and loadingFinished |
| 06:10:49 | /learn/c40/ | v8, no debug flag, HTTP 204, TLS and loadingFinished |

The browser's Resource Timing responseStatus was zero even for the successful requests. GA4 reporting remains unverified. Storage denial can limit [DebugView](https://support.google.com/analytics/answer/7201382). Check the matching ordinary visit in Realtime. The production revision still requires owner action.

**Regression evidence.** Node 24.20.0 and Python 3.9.6 passed the required geometry, Boolean, schedule, nine build-boundary, 33 JS syntax, regression, advanced lab, assembly, site, unified and support-page checks. Coverage included 162 targets, 102 model schedules, 45 pages, 589 links and 76 routes. Chrome passed 304 route/viewport combinations at 320, 390, 768 and 1440 pixels, keyboard dismissal, C01 grading, bookmark, reload, real synthetic v1 export/import, theme and six static routes. No external traffic or JS exceptions appeared with consent declined.

For a manual browser regression, set CHROMIUM to an installed Chrome executable and run `node tests/analytics_browser.cjs _site --live-tag` against a fresh build. It uses local pages, loads the real Google library after a synthetic opt-in and intercepts collector requests. It failed on v6 with zero requests and passed on v8 with one matching request. This check is independent of GA4 reporting and stays out of automated CI. Optional Python Playwright and CadQuery checks lacked dependencies. No CAD workflow changed.

## Analytics clean reset — December 27, 2026

Reviewed merged PRs #1–16, with detailed analytics diff review for #9, #10, #15 and #16. The non-analytics releases add curriculum, engineering validation, release safety, support pages, visuals and progress safeguards; no unsupported deletion of historic data or learning features. Production run 70 reported successful deployment of main 876c4f4; after reload, the live browser nevertheless created the old frame without the #16 debug flag. This is consistent with the previous cache-first analytics client and/or an old controlling service worker; not proof of the GA4 ingestion failure. Candidate uses a network-first local consent client with cached offline fallback, a versioned iframe, canonical-parent message handshake, one configuration with automatic page view, and opt-in fixed diagnostic messages. One frame per document, no tracking without consent, no direct-frame or noncanonical-parent measurement, no learning data, no new destinations or persistent identifier. External tag may still be unable to deliver from an opaque origin; a real 2xx collection request and DebugView/Realtime event are acceptance gates. Local syntax checks and focused synthetic consent, parent origin, one configuration, redacted diagnostic and online/offline cache tests passed. Full CI and owner-initiated release pending.

## Analytics diagnostic follow-up — December 27, 2026

Production Tag Manager version 2 was confirmed live with zero pending changes. GA4 Home still displayed no data. Tag Assistant could not fully connect to the isolated iframe; Google documentation notes iframe debugging may require the extension. The diagnostic candidate preserves the existing limited CSP and opaque sandbox and transmits no raw query, referrer or learning data. Only an explicit diagnostic switch after analytics consent adds debug_mode to the one page_view and enables redacted resource timing/CSP logs. A resource entry is not confirmation of GA4 ingestion; DevTools response and GA4 DebugView/Realtime remain necessary. Local Node syntax checks for all three changed scripts and test file passed; extracted synthetic analytics VM assertions passed, including consent, one manual event, global gtag, diagnostic flag, redacted status logging, and blocked request logging. Full CI and post-release receipt pending.

## Analytics delivery repair — review pending (December 27, 2026)

Live production smoke: the public homepage consent control created the sandboxed analytics iframe and the direct Google tag reported that it loaded. The configured GA4 property matched G-4WFLY7LMW2, enhanced measurement remained off, and Realtime still showed zero events after one synthetic opt-in visit. Root cause is not conclusively established; the candidate avoids implicit client identification via inaccessible cookies. It initializes the isolated tag with the already-granted analytics choice, supplies a fresh random **frame-only** client ID (not stored or reused), explicitly configures sanitized page fields, and distinguishes tag loading, event processing, timeout and error. There is no relaxation of sandbox or CSP, no new destination or cookie access, no automatic retry, no query/hash/referrer or learning-record payload. Unique-user/session counts may be inflated by separate frame visits; use page views as the primary metric. A callback is not proof of server receipt.

Local Node syntax checks and extracted analytics VM assertions passed, including explicit opt-in consent, disabled advertising flags, one manual page_view, canonical route, matching ephemeral ID, invalid/direct routes, diagnostic timeout, completion and script error. Full local clone was blocked by a TLS certificate error; local Chromium could not launch because its binary was absent. Full repository quality checks are required on the review PR. Live Google receipt of the changed code requires owner-approved production release, then one isolated consented visit, network/Realtime confirmation and review of actual collection with guardian/qualified privacy reviewer. No production release initiated.

## Progress protection review — December 27, 2026

Source snapshot from canonical main 82b56cfcd64a6ba61607bbcec6b6acc91a8b84f7. The previous checkout predated PR #13. The new shared-storage test reproduced the lost update on main when the second tab opened C02 after the first saved a C01 note. The candidate rejected stale automatic writes, preference changes, reset, delayed import and writes after deletion. Reload, formatted v1 data, successful import, read failure and quota rollback passed. The snapshot check is a separate read and write. Simultaneous writes between those operations remain possible.

Local checks passed with Node 24.20.0 and Python 3. Geometry and sampled Boolean checks covered 162 targets. All 102 historical schedules, nine build tests, 30 app syntax checks, regression and advanced lab suites passed. The assembled site passed 45 HTML pages, 589 internal links, 76 VM routes, all 200 course answer keys, 10 applications, analytics consent fixtures and support pages. Reviewed 58 numeric keys. The initial HTML, CSS and scripts total 220735 bytes, approximately 78721 bytes with separate local gzip compression, excluding images and cache fills.

Chrome exited before rendering. Screen-size review was limited to CSS breakpoints. Native focus, device layout, timing, offline updates, CAD rebuilds, external links, analytics delivery and deployed revision remain unverified. No deployment initiated.

## Learning workspace candidate — December 27, 2026

45 generated public HTML pages and 589 links; 76 unified routes rendered in a synthetic VM. Nine file-boundary tests; original version-1 imports, additive workspace restore, invalid/duplicate field rejection, note escaping, reset cancellation and failed-write rollback, preference preservation, glossary/command results, missed-question recording and clearing, calculator precision, 192 rotation states with periodic full turns, and existing cookie preference fixtures. 162 geometry/Boolean targets, 102 model schedules, historical and advanced/assembly regression, JS syntax and support-page checks passed. Four lesson orbit illustrations use analytic blocks and a 48-sided visualization of a cylinder, with synchronized parameters, orthographic projection and visible-face shading; they are not native CAD geometry verification. Existing project STEP/drawings unchanged. Native browser binary unavailable, so responsive visual inspection, pointer/keyboard behavior, focus and offline cache update remain owner review items. No production deployment or analytics logic changes.

# Privacy, terms and feedback — December 27, 2026

45 public pages and 588 links checked; all three support links on every built HTML page; support documents have no analytics scripts or submission forms. Local-only feedback copy, empty message and manual fallback passed; 8 build-boundary tests, 70 unified routes, 162 geometry targets and Boolean checks, 102 model schedules, regression, advanced lab and JavaScript syntax checks passed. No live browser, native CAD, or legal compliance verification. No private mailbox created. Review actual data practices, retention, child privacy and contact details with a guardian and qualified reviewer before publication. Factual hosting reference: https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages ; privacy references: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement and https://policies.google.com/privacy ; child privacy guidance: https://www.ftc.gov/business-guidance/privacy-security/childrens-privacy . No new analytics capability or deployment.

## Visual refresh candidate — December 26, 2026

The refreshed identity uses four discrete segments in the existing scalable icon format. The four locally rendered WebP renders depict original Workbench STEP geometry from the hash-verified packed project data (P02 clevis, P03 keyed collar, P07 finned heat sink, P10 assembly). CadQuery tessellated the original solids; Blender rendered orthographic views with neutral studio illumination. These are illustrative images, not new dimensioned drawings or native rebuild evidence. Total committed render payload is approximately 73 KB; public CSS decreases from 49,176 to 21,794 characters. The live curriculum, lesson and project IDs, local data schema, existing browser privacy behavior and backup compatibility are unchanged. The build allowlist accepts exactly the four named images and rejects others.

Local source and output tests: geometry 162 numerical targets; 162 Boolean cross-sections; 102 static feature schedules; 7 public boundary tests; legacy and concept regression (40 concepts, 200 questions, 34 diagrams); advanced/assembly tests; syntax for every Upload_1 JS file; clean public build, 43 pages and 433 internal links; unified VM rendered 70 routes and all service-worker asset paths. Original retired model pages were retrieved solely for the existing validation checks. The image files decoded successfully. An optional new synthetic responsive browser test covers four widths, visuals, progress, navigation, dark theme and static pages, but could not execute on this workstation because Chromium and Playwright's browser binary are absent. Actual layout, keyboard, assistive-technology and offline review remain required. No native CAD verification, external tracking verification, outreach or production release was performed.

# Engineering validation and production audit

## Optional analytics delivery candidate — December 26, 2026

The isolated frame queues one explicit GA4 page view using the public canonical path and existing measurement ID. The consent popup requires a fresh choice and provides equal allow/decline controls, revocation and truthful Google measurement disclosure. Synthetic fixtures check denied defaults, explicit analytics consent, ad denials, one event, no query/hash/referrer, no direct-frame or invalid-path tracking, and unchanged sandbox. These fixtures do not verify Google's live network request or reporting; confirm after owner-approved release. No production deployment or new service.

## Assembly capstone and guided exploration — December 26, 2026

WB-A05 guide slide has four valid independently calculated CAD component B-reps (base, support, rail, carriage) and six placed instances. Separate STEP part reimports retain volume and centroid; neutral assembly reimport retains six solids, volumes and placed centroids. Pairwise CAD Boolean intersections at X=−40,−35,−32,−16,0,16,32,35,40 agree with the independent analytic overlap. Zero positive overlap at ±35 contact and within; at ±40 overlap 5114.098525 mm³ between only the carriage and corresponding support. Mixed-density mass 468.695965 g, X centroid +5.361490 mm at X32, gap 3 mm. 64 mm specified travel and one intended DOF are engineering requirements, not a tested native solver. Rendered and inspected four nominal orthographic sheets and HLR assembly preview.

Interactive top-view diagram presents analytically prescribed poses from −40 to +40 and exposes gap, shared volume and centroid; deliberately permits out-of-range exploration. Guided/independent modes and measured acceptance checks have VM fixtures, not real browser execution. Benchmark PhET, Khan Academy and Onshape teaching choices in CAD_LEARNING_RESEARCH.md. New exact asset allowlist and service-worker shell; no legacy IDs or progress change. All required regression/build checks pass, 148 pages and 1,330 links. Browser binary and native CAD GUIs unavailable; formal drawing compliance, native mating/limits/joint behavior and learner testing pending. No deployment or outreach.

## Transferable CAD curriculum — December 26, 2026

All 40 existing lesson IDs enriched (5,516 words of new content), six recommended modules, CAD tools discovery equivalents for SOLIDWORKS, Fusion, Onshape and FreeCAD, 40 original practical tasks/checks, troubleshooting, native-file onboarding and source-linked guidance. Quiz answers and self-reported lesson completion remain separate; original progress is unchanged. The build renders the same lesson data into all 40 static pages. Optional `python3 scripts/check_learning_examples.py` used existing CadQuery 2.7/Open CASCADE and verified 34 additional exercise geometry states (including circular/rectangular cut, fillet, chamfer, shell, sweep, loft, Boolean and centroid checks). No installation required; no artifacts generated. Analytical checks and representative B-reps do not certify native feature history or joint behavior. Browser execution remains blocked by missing native browser executable; independent native workflow and accessibility/learner validation pending. Required local checks passed (162 targets, 102 schedules, 4 file boundary tests, syntax, regression coverage of every study route, advanced nine states, 148 pages, 1,323 links). No release or outreach.

## Research-based lab expansion — 26 December 2026

Continues draft PR #7 from c52989c. Research mapping and learning rubric: CAD_LEARNING_RESEARCH.md. Added WB-A04 (draft, shell, rib, chamfer, mirror, blind holes, equations, three configurations), four planar removed-section sheets, guided/challenge mode, feature dependency plans and acceptance checklists. The shell envelope is validated against the kernel's native offset shell volume; the final intersect/fuse construction uses the equivalent ruled outer and constant-normal-offset cavity. This does not demonstrate the SOLIDWORKS Shell/Rib feature rebuild.

| Configuration | CAD volume mm³ | Mass g | Z centroid mm |
|---|---:|---:|---:|
| Compact | 37616.190308 | 101.563714 | 8.549691 |
| Tall | 57373.227405 | 154.907714 | 10.734304 |
| Service (rib suppressed) | 53404.558707 | 144.192309 | 10.790972 |

All nine solids single valid B-reps, independent analytic volume agreement within 0.001 mm³, STEP reimport volume/centroid verified and artifact hashes tested. Removed sections intersect actual CAD solids with labeled plane faces; hatch and locator generated from the geometry. Rendered and visually inspected all four sections plus enclosure orthographic sheet; corrected leader positions and label collisions. Not a full standards audit; dimensions are nominal, no fabrication tolerances. Existing app IDs and progress compatibility preserved.

Local required tests passed: 162 geometry targets and Boolean feature checks, 102 matching public schedules, 4 build-boundary tests, all app JS syntax, legacy regressions, nine advanced artifact hashes/checker boundaries, challenge disclosure/sheet-switch interaction fixtures, 148 pages and 1,245 internal links. Actual browser route/layout and native SOLIDWORKS rebuild unavailable in this environment. Native feature-tree and configuration reversibility, independent drawing reconstruction and learner testing remain review gates. No production deployment or outreach.

## Advanced modeling lab — 26 December 2026

Base main 25cb1edd; 3 original multi-feature designs with 2 states each. CAD generation via CadQuery 2.7.0/Open CASCADE, one valid solid per state, STEP round-trip confirmed, volume independently derived (cylindrical sums, integration of linear rectangular sections, sweep length × section). All six agree to within 0.001 mm³. Uniform density 0.00270 g/mm³. Centroids taken from kernel.

| Model | A mass (g) | B mass (g) | Centroid axis A / B (mm) |
|---|---:|---:|---:|
| WB-A01 | 79.835 | 83.907 | Z 10.586 / 12.420 |
| WB-A02 | 216.660 | 254.460 | X 4.784 / 8.133 |
| WB-A03 | 72.146 | 83.267 | X 45.023 / 52.860 |

Three geometry-derived SVG sheets visually rendered and inspected: aligned top/front/right directions, hidden-line projection, dimension/feature schedules, title block, overall dimension lines; isometric preview. Display tessellation deflection 0.02 mm; no formal drafting-standard compliance claim. Native SOLIDWORKS model feature tree, actual rebuilds and independent CAD user review are pending.

Local CI-equivalent checks passed: 162 old analytical and Boolean targets, 102 schedules, four build boundary tests, all JS syntax checks, legacy regression, advanced artifact hash/scoring tests, 148 pages and 1,244 links. Browser verification blocked: installed Chromium wrapper has no executable, Playwright cache lacks browser. No production deployment or outreach.


## Release guard authentication repair — 25 December 2026

Main d9f60712642e5ebd76a8746ec0b230e9d3808dbb was merged and quality passed in workflow run 51913554225; release-guard failed with HTTP 403 from an unauthenticated environment API request and deployment was skipped. Changed only the guard authentication, job-scoped Actions read permission and failure messages. Bash syntax and mocked API tests passed: configured reviewer succeeds; missing/empty reviewers, malformed response and HTTP failure all fail closed. Real authenticated environment API access will be verified on the next owner-initiated main deployment. No protection settings changed and no deployment initiated.

## Integrated UX and CSWA review — 25 December 2026

Verified GitHub main is 86e29add361a5d5217abfe72f7ab80dfb996a433; applied the integrated patch to a clean local checkout of that exact commit. Corrected malformed numeric exam data-answer attributes and reconciled overlapping test fixtures with the retained UX behavior (blank input does not overwrite the prior result). Independently recomputed the fixture plate mass and centroid: original 99.345 g, (−0.131, 0, 5.926) mm; edited 96.698 g, (−0.281, 0, 5.895) mm. Skipping the negative-X pocket leaves negative X centroid, not positive X. Regression tests cover both results.

All required local checks pass: 162 analytical and Boolean geometries; 102 model schedules; three build boundary tests; JS regression including all ten exam render and score paths, five diagnostic disclosures and lesson links, legacy minutes and transactional backup import; five JS syntax checks; 147 pages and 1,232 internal links. No geometry dataset, learner storage key, backup version, or existing IDs changed. Main quality run 51227612682 succeeded.

Browser smoke attempted using Playwright and the available Chromium wrapper; no Chromium executable exists behind the wrapper, so no candidate layout, physical device, screen-reader or service worker upgrade verification is claimed. Actual SOLIDWORKS rebuilds are pending. No deployment or outreach initiated.

## Combined answer entry and CSWA review

GitHub main 86e29add361a5d5217abfe72f7ab80dfb996a433 matched local c5801a8 for all 11 changed blobs since 936eeac. The previously isolated combined shell used v2.1.5-beta. Synthetic checks only.

- python3 scripts/validate_geometry.py · 162 targets. Maximum absolute differences 0.000500000002 mm³, 0.000049782 g and 0.000049600 mm.
- python3 scripts/check_boolean_geometry.py · 162 passed. Maximum volume error 0.000951% and centroid error 0.000081 mm.
- python3 scripts/check_model_pages.py · 102 schedules matched. python3 tests/test_build_site.py · 3 passed.
- node --check passed for all five app scripts. node tests/regression.cjs passed for 40 lessons, 102 model inputs, 162 tolerance boundaries, 10 exams, v1 imports, historical minutes, readiness without minutes, five disclosures and five lesson targets.
- python3 scripts/build_site.py _site and python3 scripts/check_site.py _site · 147 pages and 1,232 links passed.
- Loopback denied. Chrome exited with SIGABRT before rendering the local diagnostic, B01 and WA1 at 320 and 1440 px. Keyboard, layout, persistence and cache activation remain pending. Both CAD rebuilds remain pending.

## Earlier standalone answer entry review

Base main 86e29add361a5d5217abfe72f7ab80dfb996a433 (merged PR #3). The 11 changed files matched local c5801a8 by Git blob SHA. Tests ran in an isolated copy with synthetic records.

- python3 scripts/validate_geometry.py · 162 targets, maximum absolute differences 0.000500000002 mm³, 0.000049782 g, 0.000049600 mm.
- python3 scripts/check_boolean_geometry.py · 162 passed, maximum volume error 0.000951%, centroid error 0.000081 mm. CAD rebuild evidence remains pending.
- python3 scripts/check_model_pages.py · 102 schedules matched.
- python3 tests/test_build_site.py · 3 passed. node --check passed for all five app scripts.
- node tests/regression.cjs · passed. Includes 40 lesson links, 102 model inputs, 162 tolerance boundaries, 10 exams, v1 import and a synthetic B01 form submission preserving 10 historical minutes.
- python3 scripts/build_site.py _site_verified and python3 scripts/check_site.py _site_verified · 147 pages and 1,232 internal links passed.
- Browser verification pending. Loopback binding denied and isolated local-file Chrome exited before rendering. Recheck narrow layouts, keyboard focus and service-worker refresh on an authorized test machine. Remote CI and production availability unverified.

## Learning experience review — 25 December 2026

Base main `86e29ad`. No geometry targets, model IDs, static feature schedules, lesson guides, or exam content changed. Local CI-equivalent validation passed; see UX_REVIEW.md for benchmark, tests and exact limitations. Added single-field answer and legacy-data retention tests; candidate browser execution is blocked by missing Chromium binary. No actual SOLIDWORKS rebuild or production deployment performed.

## Technical maintenance review — 23 December 2026

**Base revision:** canonical `main` [936eeac](https://github.com/WorkbenchCAD/workbenchcad.github.io/commit/936eeac7a3b7298a2d52385ca015327a44b70674). [PR #2](https://github.com/WorkbenchCAD/workbenchcad.github.io/pull/2) merged, [main quality run 51206749848](https://github.com/WorkbenchCAD/workbenchcad.github.io/actions/runs/51206749848) succeeded, and there were zero open PRs during the public review. The production homepage, feedback, lesson index, B01, robots and sitemap returned HTTPS 200. The public Pages environment had a required-reviewer rule. The existing repository connector reports read permission and `push=false`; the reviewed work is preserved locally and as a consolidated patch. Candidate deployment and remote CI remain pending authorized owner review.

### Engineering content and mathematical checks

| Area | Evidence and outcome |
|---|---|
| Lessons | Read all 40 original guides and concept answer explanations; no arithmetic discrepancy found in the reviewed worked examples. New automated test compares static lesson concepts, steps, examples and related model links against interactive guides and validates 40 concept answer indexes. |
| Exercises and timed practice | Reused the existing 162-geometry dataset (102 library entries, 60 timed entries). Reviewed original core workflows and original/variant exam prompts against their stated target type. All ten exams contain six numerical and two conceptual questions; JS scoring regressions pass. Existing assembly, configuration and feature-workflow caveats still apply. |
| Analytical targets | 162/162 pass with maximum absolute differences 0.000500000002 mm³ (rounding), 0.000049782 g and 0.000049600 mm from stored values. |
| Independent Boolean geometry | 162/162 pass; maximum volume deviation 0.000951%, centroid deviation 0.000081 mm. New per-sampled-cross-section assertions check each cut is contained in existing material and each addition contributes its full width without overlap. Exact decimal Z endpoints remove phantom slabs (e.g. WP3-2, 12.6 + 9.45 = 22.05 mm). Synthetic overlapping addition and protruding cut each rejected by the new check. This is sampled mathematical evidence, with CAD feature applicability and topology still pending. |
| Technical drawings | 102/102 static schedules match dimensions, operations, depth and density; 162 runtime SVG/schedule checks pass. Representative B01, B03, I09, A07 and A10 plan/front drawings visually inspected on desktop, along with the B03 mobile preview. The default/reset preview now projects positive Z upwards to make a boss visibly raised (B03). A10 and five related variants now group coincident F1/F2 callouts so both features can be read. Drawings and previews are schematic visual aids; exact dimensions remain in the schedule. |
| Tolerances | Inclusive scoring boundaries could reject a mathematically valid exact limit because of binary rounding. Shared comparison now passes both limits, the 0.01 displayed-unit minimum, and rejects values 0.000001 past the limit at 0.01%, 1% and 5% for all 162 targets. Negative and zero reference values and actual 10-exam scoring are tested; model readiness retains its 1% ceiling. Existing IDs, actual values, attempt history and backup version remain intact. |
| SOLIDWORKS evidence | No authorized SOLIDWORKS session was available or used. No actual sketches, feature tree, rebuild, configurations, mates, fit, interference or drawing files were generated. Earlier raster program/report unavailable; public wording now describes the reproducible analytic/Boolean checks and explicitly identifies prior raster evidence as historical. |

Independent manual nominal calculations for representative models (millimeters, grams; uniform practice density):

| ID | Formula or check | Independent result (agrees with target) |
|---|---|---|
| B01 | 64 × 38 × 8, aluminum 0.0027 g/mm³ | 19,456 mm³; 52.5312 g; centroid (32, 19, 4) mm |
| B03 | 60 × 40 × 10 + 33 × 24 × 15 | 35,880 mm³; 96.876 g; centroid X 28.8411, Y 20, Z 9.1388 mm |
| B04 | π(19² − 9²) × 24 | 21,111.5026 mm³; 165.7253 g |
| B09 | 54 × 36 × 14 − 32 × 18 × 6; remaining floor 8 | 23,760 mm³; 64.152 g |
| I09 | π(27² × 30 − 10² × 21 − 17² × 9), through bore plus wider 9 mm layer | 53,938.0043 mm³; 458.4730 g |
| A07 | π(19² − 9²) × 22 + π9² × 84; collar and shaft separately | 40,727.6072 mm³; 319.7117 g; Z centroid 39.6242 mm; nominal travel 62 mm, clearance zero |
| A08 | 92 × 54 × 8 + 24 × 30 × 19 + 43 × 30 × 19; target gap 39 − (10+24) | 77,934 mm³; 210.4218 g; X centroid 46.3474 mm; 5 mm gap; shifted overlap 1,140 mm³ |

### Candidate browser and workflow verification

- Local Node.js v24.20.0 and Python 3.9.6. Required geometry, Boolean, static model, three build-boundary tests, JS regressions, all five app JS syntax checks, assembly and public-site checks passed. Build generated 147 pages; checker validated 1,232 internal links. Output used a new ignored directory.
- Isolated fresh Chrome profile, local loopback candidate origin, synthetic records only. Tested 20 routes at 320, 390, 768 and 1,440 CSS pixels (80 combinations); all had a main heading and no document-level horizontal overflow. Routes included home, onboarding, search, dashboard, curriculum, L01, L34, library, B01, I09, A07, A10, exams, history, diagnostics, tools, planner, log, about and privacy. Drawing container intentionally scrolls horizontally on mobile.
- Mobile menu Escape restored focus; skip link focused main. Correct L01 answer and completion, B03 1% boundary attempt, WA1 answer/timer across actual reload and exam submission passed. Real v1 JSON download contained synthetic lesson and attempt records. Invalid import retained progress, valid import restored and added the synthetic lesson. Offline cached shell reload preserved progress and rendered the B01 route. Browser reported no runtime exceptions or external page requests in these flows.
- Feedback route and public GitHub issue link verified without posting; draft textarea has a label, no submission form, no automatic external request and `form-action 'none'`. The public issue template has five expected categories and no requested identity or contact fields. GitHub publication would expose the account identity as explicitly described on the page. The public issue creation flow was not submitted.
- Remaining limitations: actual device/browser matrix, assistive technology, comprehensive color-contrast and keyboard testing, all model projection visual inspections, cross-tab progress (source uses whole-state localStorage writes), disabled/quota storage in real browsers, cross-version service-worker activation and official external resource recheck were not completed. Existing synthetic failed-import tests pass. These items remain prioritized in BACKLOG.md.
- Automation: PR quality, main quality, owner-dispatched protected release and public availability smoke have distinct responsibilities. The local weekly schedule is recorded as paused pending OA-6. No overlapping job or trigger requiring removal was identified; no schedule was started or added, and no release gate was weakened. No paid service, account settings, student records, outreach, merge or production deployment was involved.


## GitHub Actions Node.js 24 migration — 22 December 2026

Canonical main `f81ecc0` had successful quality and deployment checks in runs [51126750270](https://github.com/WorkbenchCAD/workbenchcad.github.io/actions/runs/51126750270) and [51170906121](https://github.com/WorkbenchCAD/workbenchcad.github.io/actions/runs/51170906121), but their annotations identified Node.js 20 checkout, configure-pages and the uploader nested in upload-pages-artifact. Public homepage returned HTTP 200; the existing Pages environment had a required-reviewer rule. Both repository workflows were inspected; availability uses shell/Python only.

| Action | Selected revision and runtime |
|---|---|
| [`actions/checkout`](https://github.com/actions/checkout/blob/3d3c42e5aac5ba805825da76410c181273ba90b1/action.yml) | v7.0.1, Node.js 24, both job references |
| [`actions/configure-pages`](https://github.com/actions/configure-pages/blob/45bfe0192ca1faeb007ade9deae92b16b8254a0d/action.yml) | v6.0.0, Node.js 24 |
| [`actions/upload-pages-artifact`](https://github.com/actions/upload-pages-artifact/blob/184611a949513b20f61dfa428290541c8711cfdf/action.yml) | v5.0.1, composite; pinned [`actions/upload-artifact` v7.0.1](https://github.com/actions/upload-artifact/blob/043fb46d1a93c77aae656e7c1c64a875d1fc6a0a/action.yml) uses Node.js 24 |
| [`actions/deploy-pages`](https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/action.yml) | Existing v5.0.1 pin, Node.js 24 |

Local checks passed with Node.js v24.20.0 and Python 3.9.6. All 162 signed-prism targets and Boolean cross-sections passed (maximum Boolean volume error 0.000951%, centroid error 0.000081 mm); 102 static model feature schedules matched; three public-build boundary tests passed; synthetic JS regressions and all five app JS syntax checks passed; the build produced 147 public pages and the checker validated 1,232 links. The expected `.nojekyll` marker was the sole hidden build entry. Workflow comparison confirmed only action revisions/comments and the explicit hidden-file input changed; all direct pins are 40-character SHAs. The availability workflow, permissions, timeouts, quality commands and dispatch/reviewer gates were retained.

The migration changes CI configuration only; browser routes and application source are identical to the baseline. Production deployment was not exercised. The Pages deploy action has a separately reported upstream [DEP0040 punycode warning](https://github.com/actions/deploy-pages/issues/434) in v5.0.1; confirmation of release-only runtime annotations awaits an owner-approved release. Standard public GitHub-hosted runners [have no usage charge](https://docs.github.com/en/actions/concepts/billing-and-usage); no added artifact, dependency service or paid resource is required.

Baseline: canonical main commit `2e46809` (December 2026). Source contains 40 guided lessons, 30 core models, 72 variants, 60 timed-exam geometries, 10 practice exams (80 questions). This project is an educational beta.

## Verification evidence

| Check | Scope | Result |
|---|---|---|
| Independent closed-form signed-prism calculation | 162 geometries; rectangle, rounded rectangle, circle, polygon (shoelace area/centroid); signed volume and first moments, density | 162/162 pass; maximum absolute errors 0.000500000002 mm³, 0.000049782 g, 0.000049600 mm |
| Independent Boolean cross-section integration | Ordered union and subtraction of x-intervals per y and z slices; 1,024 midpoint samples per model height per z slab | 162/162 pass; maximum volume error 0.000951%, centroid error 0.000081 mm |
| Static feature schedules | 102 public exercise pages compared against runtime data | 102/102 match operations, dimensions, diameter, Z start/end, density and exercise IDs |
| Stored prior raster comparison | Dataset `checkError` values for 162 geometry entries | Prior reported maximum 0.2513% volume deviation. Original raster program/report absent from canonical source; this run did not independently reproduce raster comparison |
| Actual CAD rebuild, configuration, mates, interference | Core and exam workflows | Pending; no CAD software exercised in this run |
| Dimensions/drawings | Runtime generation for 162 targets; B01 live visual/accessibility structure and feature schedule, no NaN/Infinity in runtime SVGs | Basic regression passed. Independent Boolean integration agrees and static-to-data checks pass; full drawing visibility and CAD-specific feature operation validity remain pending |
| Answer scoring | All ten exams, 8 questions each, correct scoring and blank expired attempt | Passed VM regression. Browser timing/reload coverage pending |
| Backup and persistence | v1 synthetic data, invalid backup rejection, failed and successful import write, numeric completion, storage key | Passed logic regression. Real-download/import and concurrent-tab tests pending |

When adding or correcting a model, record ID, feature dimensions and units, material density, formula/independent calculation, centroid reference, expected tolerance and CAD evidence when available. For signed volumes, check that cuts lie within the prior solid and same-sign volumes do not double-count; use independent Boolean integration where needed. Drawings are schematic, the feature schedule governs. A numerical match alone cannot verify CAD operations, assemblies, tool behavior or certification scope.

## Production/source audit

| Area | Evidence / finding | Disposition |
|---|---|---|
| Live availability | HTTPS 200 from GitHub Pages, HSTS present; homepage loaded in browser, model library B01 and privacy screen navigated; no console warnings/errors observed in sampled model route | Scheduled smoke check prepared |
| Functional/navigation | Home, model library, drawing, controls and privacy rendered; app uses hash routes and static deep links | Static internal URL checks and route regressions added; exercise/exam complete browser flows pending |
| Engineering content | Signed calculation agrees at stored precision; prior raster deviation documented above. Actual CAD rebuilds pending | Both numerical methods and static schedule checks pass; CAD rebuild and drawing projection visual checks remain in P0 backlog |
| Discoverability | Live robots allows crawling; live sitemap contains 145 routes; static lesson/model URLs and canonical tags exist. Home lacked social metadata | Build generates social tags and sitemap for all 147 pages; original article and descriptive title/fallback text added |
| External links | Two official certification pages and Web Help verified through accessible official pages; YouTube resource responds 200. MySolidWorks training and tutorials returned blocked/unavailable to automated requests. | Recheck blocked routes in a browser. Official CSWA and CSWP timing/pass claims match published objectives. |
| Onboarding | Home has three pathways, diagnostic, guided onboarding and clear account-free flow | Retained; reference checklist added |
| Accessibility | Skip link, main landmark, labeled model inputs and drawing SVG observed; progress bars lacked accessible names | Added name and static checks; contrast/focus/keyboard, screen reader testing remain |
| Mobile | Live 390px viewport: B01 exercise and practice exam index had 390px document widths; drawing scroll container 330px with 450px SVG. Added keyboard-focusable drawing region and scroll hint. | P1 broader mobile matrix pending |
| Performance | Root HTML 2,520 bytes live; local app JS/data/lesson/viewer/CSS combined ~282 KB uncompressed; no external runtime dependencies. Static Pages cache-control max-age=600; offline shell exists | No real-user Core Web Vitals or controlled cold-load trace measured; performance trace and large library render profiling pending |
| Security/privacy | Restrictive meta CSP, same-origin scripts, escaped rendering, browser-only storage, no required third-party analytics; GitHub Pages request metadata possible. Header CSP/frame protections unavailable from observed header set | Checks for inline scripts/event attributes, insecure links and CSP; full security review pending |
| Import/export | Existing confirmation and v1 validation. Failed storage write could swap in-memory state before persisting | Fixed write-before-swap; synthetic regression passes. Personal storage untouched |
| Feedback | Existing page offered a draft only and referenced unspecified private channel | Account-free report draft, optional existing GitHub issue pathway and five categories added |

## Running checks

```
python3 scripts/validate_geometry.py
python3 scripts/check_boolean_geometry.py
python3 scripts/check_model_pages.py
node tests/regression.cjs
python3 tests/test_build_site.py
for file in Upload_1/*.js; do node --check "$file"; done
python3 scripts/build_site.py /tmp/workbench-site-new
python3 scripts/check_site.py /tmp/workbench-site-new
```

CI must pass before merging. Require separate explicit owner approval and protected Pages environment review before deployment. Recheck production after a reviewed release. Build and tests use synthetic records only; actual personal progress must stay private.

Official certification sources checked December 2026: [CSWA Design Associate](https://www.solidworks.com/certifications/cswa-design-associate) and [CSWP Design Professional](https://www.solidworks.com/certifications/solidworks-design-professional). The published K–12 academic-provider CSWP prerequisite is CSWA.

Real-browser candidate smoke used a loopback-only temporary origin, synthetic data and a private test session. Lesson L01 concept answer was marked correct; exam review showed 1 correct/7 unanswered; optional feedback draft and outbound issue link rendered. The sampled candidate browser reported no console warnings/errors. No personal data was accessed.

## Operating cost and security audit — December 2026

Scope: canonical Workbench source, the candidate maintenance branch, unauthenticated public metadata for the canonical repository, the existing local automation and official service documentation. No personal documents, passwords, browser credentials, unrelated projects, private repository settings or billing settings were accessed or changed. Public metadata was queried read-only. No new integrations, account actions or releases were performed.

| Risk | Observed evidence | Technical control and status |
|---|---|---|
| Production deploy without separate owner approval | Live `main` deploys on push; candidate formerly did too. Public API showed `github-pages` environment has a branch policy but no required reviewers. | Candidate restricts production deployment to explicit manual dispatch from canonical public `main`, with a default-false deploy input, successful CI, and a fail-closed reviewer configuration check. Owner must set the required reviewer in GitHub; this remains pending. The live workflow remains unchanged until the owner reviews and releases the branch. |
| History changes or unreviewed main pushes | Public GitHub API showed `main` is unprotected and no repository rulesets were listed. Inherited or nonpublic policies could not be evaluated. | Owner should configure an active ruleset requiring PR reviews/status checks, blocking force-push and deletion, and restricting bypass. Agents never delete repos, force-push or modify account settings. |
| Runner charges or privileged job execution | Public repository; both current/candidate use standard Ubuntu, short timeouts and first-party Actions. The live workflow exposes write permission at workflow level; candidate limits write permissions to deployment. | Candidate guards every job to run only for the canonical public repository; quality and availability use read-only tokens, checkout does not persist credentials. Standard public runners are currently free. Never switch to larger runners, private repo, external CI or cloud usage without a verified no-cost path and approvals. |
| Artifact or hosting overage | Existing Pages static site and one deploy artifact. Candidate artifact retention is one day and built site is under 1 MB. No added caching, packages, provisioned compute or payment integration. Hosting/runtime usage and storage charges not visible from the public audit. | Keep existing Pages free limits, use short retention, avoid uploaded diagnostics and caches, maintain owner-enforced spending stop where supported, and reject any unverified billing operation. |
| Mutable action release tags | Existing workflow referenced major-version tags. | Candidate pins four existing official Actions to verified full commit SHAs, with version comments. Owner may enforce SHA pinning via supported repository policy. Review updates in PRs. |
| Accidental publication or credential disclosure | Previous build copied entire Upload directories. Source contains local-only progress and explicit external links; no server database, dependencies, paid API, analytics script, or credential-shaped tracked files detected. Common token/private-key pattern scan reported no matches in version-controlled application, workflow, script and test files; pattern screening cannot establish absence of all secrets. | Candidate uses an allowlist for public application assets/pages, rejects unexpected files, duplicate paths and symlinks before copying the offending file, and ignores common local-only data/key files. Public source must be reviewed; use GitHub's free public secret scanning and push protection where available. Never put actual keys, tokens or learning records into source or test data. |
| Cross-project/personal access | Workbench is a dedicated checkout, but repository instructions alone cannot enforce OS-wide access boundaries. No credentials or unrelated data were inspected. | Owner should use a Workbench-only sandbox/mount, no home-directory access, no browser/keychain access, no admin/account/billing tools, repo-scoped read/write capability only when already authorized, and a narrow allowlist of free public services. |
| Paid Codex credits | The read-only usage status returned included usage available and no credit balance at audit time. It provides no verified permanent project-level paid-credit denial before scheduled starts. A model can consume usage before its prompt runs. | Updated existing weekly prompt with strict preflight, project scope and stop conditions; paused unattended starts until a hard non-billable boundary can be verified. No billing, plan, or payment setting was changed. |
| Unapproved integrations or outreach | Current site uses voluntary outbound links/feedback, no third-party runtime submission. | Keep external access to approved existing public resources only. Require specific owner approval for integrations; never automate posts, messages or deployment. |

References checked against current official documentation: [GitHub Actions costs](https://docs.github.com/en/actions/concepts/billing-and-usage), [artifact and runner billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [environment required reviewers](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets), [immutable action pinning](https://docs.github.com/en/actions/reference/security/secure-use), [public secret scanning](https://docs.github.com/en/code-security/how-tos/secure-your-secrets/detect-secret-leaks/enable-secret-scanning), and [Codex allowance and credits](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).

## Optional aggregate analytics — review candidate

No production analytics requests made. Synthetic tests inspect the generated local script and restrictive CSP. Full CI, browser opt-in/opt-out and opaque-origin sandbox validation, and synthetic GA4 Realtime receipt remain pending until verified. The container configuration and analytics collection were not accessed or changed.


## Direct GA4 tag candidate — December 28, 2026

The owner asked to remove the sandbox after repeat opaque-frame failures. An isolated direct standard tag produced recorded GA4 views. The replacement integrates the standard gtag into the page after renewed consent. It uses one explicit canonical page_view, denies advertising consent, disables automatic configured page views, sets host-only session cookies, and disables the tag on withdrawal. The privacy policy discloses loss of the former same-origin storage isolation. No private learning records or production data were read or transmitted; the browser preview used an isolated local origin with only synthetic test data.

- Nine Python build boundary tests, production bundle build, static checks (45 pages, 589 links), 76 unified course routes, 10 CAD applications, version-1 progress regressions, support-page checks, JS syntax, and focused measurement tests passed from current main's required build inputs.
- A browser preview of the built c01 lesson with only the test origin and page title substituted showed consent awaiting, a matching collection resource after Allow, and a declined state after withdrawal/reload.
- GA4 Realtime displayed one view labeled **Workbench direct candidate synthetic validation**. This confirms end-to-end receipt for that synthetic candidate; it does not establish receipt from the deployed production revision.
- Full hosted quality workflow, native browser matrix, final production network/Realtime check and qualified privacy review remain release gates. No production deployment performed.

## Visitor tracking removal — December 28, 2026

Owner requested all tracking code removed. Earlier measurement validation entries are historical and superseded. Tracking assets, setup tests, UI, CSS, CSP allowances and service-worker references have been removed. Public page checks require local scripts, images and connections only; privacy policy and README reflect local-only learning storage and hosting. Production still requires owner deployment.
