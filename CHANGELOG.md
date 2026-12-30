## Placement-check feedback — December 29, 2026

- Replace the long 12-question placement page with one question at a time, explicit position and answered count, Back/Next navigation and a clean retake. Allow blank answers rather than forcing guesses; unanswered questions recommend the same review as incorrect answers.
- Rewrite ten multiple-choice items to test realistic CAD misconceptions in the same six units and retain the two numerical items, per-unit scoring, recommendation and local-only/non-mastery behavior. Show expected answers and explanations after completion.
- Bump the coherent offline shell cache and extend synthetic and optional browser regression tests. Do not deploy automatically.

## Learning experience polish — December 28, 2026

- Compact the homepage and show a first parametric block, with real reference model renders for later projects. Make the curriculum unit groups collapsible and the recommended unit open by default.
- Add an optional 40 × 30 × 10 mm first model and changed-length volume check (12,000 and 15,000 mm³), using the existing C01 lesson and local progress. Record numerical completion only, not native CAD proficiency.
- Reuse Review practice for missed questions and a local spaced review: one day after the first checked concept, seven days after successful review. Older checked concepts become eligible without rewriting their records. Restore older v1 backups unchanged except optional new fields defaulted.
- Add optional answer explanations, reduce repeated progress prose and project UI, clarify full-size drawing access and static interactive links, remove unused helpers, duplicate styles and obsolete browser test assumptions. Retain dark mode, original question IDs, project data, privacy controls, host origin and protected release gates.
- The latest merged PRs are preserved as history; no open PRs required closure. No tracking, outreach or deployment.

## White and blue visual polish — December 28, 2026

- Owner feedback: replace blended blue-green panels with white, neutral slate surfaces, navy text and a single strong blue for primary actions. Lighter navigation, more whitespace, clearer separators, blue brand mark, and matching dark-mode palette. Preserve meaningful green success, amber warnings and diagram reference colors.
- Removed duplicate lesson jump bar, adjacent practice and transfer navigation, repeated explanation links and duplicate next-lesson actions from successful feedback. One unobtrusive jump to distant practice remains; a review link appears only after an incorrect answer, and one next/previous footer remains.
- Combined bookmark, study guide and notes in an optional Lesson tools disclosure. Removed duplicated unit recommendation card and progress action when resume equals next. Preserved all lesson/project links, content, grading, preferences, local data and storage.
- Added contrast checks for the shipped light and dark palettes and all-lesson regression assertions for navigation. Bumped offline cache. Automated checks passed; real browser executable unavailable.

## Guided learning experience — December 28, 2026

- Addressed two community usability reports: simplify repetitive curriculum labels and descriptions, highlight the next unchecked concept, and make the beginner route explicit.
- Home now recommends the next concept (with a separate resume-last-lesson action when appropriate); unit and curriculum lists use compact rows and optional project groups. Existing routes remain accessible.
- Lesson sections provide a learn → practice → transfer sequence, directional actions after successful submissions, and direct return-to-explanation controls. Unit review feedback and each CAD project link to exact relevant concepts. Project prerequisite counts use existing progress, never a new lock.
- Adapted general design principles from [Duolingo's learning path](https://blog.duolingo.com/new-duolingo-home-screen-design/), [Brilliant's learning paths](https://brilliant.org/help/features/what-are-learning-paths/), and [Khan Academy's mastery documentation](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery); no proprietary interface or content copied.
- No changes to question content, grading, CAD geometry, v1 backup format, tracking, or deployment protection. Cache bumped. Local automated quality checks passed; browser execution blocked by missing Chromium binary.

## Visitor tracking removal — owner-requested

- Remove all visitor tracking runtime code, settings controls, third-party resource permissions, related tests and cache entries. Update privacy and README; retain local learning records, Search Console verification, and GitHub Pages hosting. Previous measurement entries below are historical, not release instructions.

## Page measurement — direct standard tag (owner-requested candidate)

- Remove the measurement iframe and its two runtime assets. Load a single Google tag directly after renewed analytics opt-in, deny advertising consent, use session cookies, send one explicitly configured canonical page view, retain past opt-outs, disable and reload on withdrawal, and advance the service-worker cache.
- Direct-tag browser preview generated a collection request and its uniquely titled synthetic visit was recorded in GA4 Realtime. Production verification is still required. Privacy notice now discloses that the third-party script shares the page origin with learner storage.

## Page measurement — ground-up replacement, pending owner review

- Remove the previous three analytics runtime files and GTM loader. Rebuild one direct Google tag behind fresh explicit opt-in in an opaque frame; retain previous declines and no advertising or persistent analytics cookies. Replace the runtime tests and version the new assets. Earlier releases below are historical; no prior analytics path is active in the candidate.

## Analytics consent signal correction — proposed

- Resolve the observed mismatch between visitor opt-in and Google receiving only denied analytics consent. Renew explicit permission, retain previous declines, grant analytics only inside the existing opaque frame and retain the native storage barrier and denied advertising settings. Use a temporary page-view identifier and refresh the cache to v10; real GA4 reporting remains an acceptance gate.

## Additional GTM container — proposed, not deployed

- Retain direct GA4 and request GTM-5RX4S7VB only from the opt-in, script-only analytics frame; share the existing data layer, preserve denied storage and advertising settings, and refresh the client/frame/cache to v9. Duplicate collection depends on external container configuration and requires owner review.

## Opt-in GA4 collection and offline updates — review pending

- Refresh the whole shell when installing the worker. Pin the consent client and frame assets to v8. Check the client and local frame policy on all 42 eligible pages.
- Keep the Google tag in an opaque, script-only frame after opt-in. Disable storage, return an empty cookie string within that frame and ignore writes. Remove the redundant client ID and send one canonical page view with advertising disabled.
- Honor withdrawal across tabs and handle failed preference writes. Match diagnostics to the stream, page and event. Add a manual real-tag regression with intercepted collection.
- Google returned HTTP 204 to isolated debug and ordinary visits. Property reporting and a protected production release remain pending.

## Analytics clean reset — superseded by PR #18 for review

- Audit PRs #1–16, consolidate #9/#10/#15/#16 analytics into one canonical-parent-authenticated isolated frame and one standard destination configuration/automatic page view. Remove repeated set/config/event fields, callback watchdog, unused feedback route and conflicting active backlog/owner instructions. Retain only explicit opt-in, disabled ads, ephemeral ID and opt-in redacted diagnostic status. Refresh the cached analytics client from network while online, with offline fallback and a versioned frame. Preserve all other coursework, release guard and progress protection.

## Analytics diagnostics — review pending

- Add an explicit, consent-gated diagnostic URL switch, Google DebugView event flag, redacted resource timing and CSP diagnostics. Publish the standard global gtag function in the existing isolated frame. Preserve all analytics consent and sandbox boundaries; bump app shell cache. No new destination or automatic events.

## Analytics delivery repair — review pending

- Preserve the existing opt-in opaque-origin frame. Use a random per-frame client ID and initialize consent from the explicit opt-in, configure the canonical page location at the destination, and add tag-processing diagnostics without duplicate event retries. No storage, advertising, or external destination expansion; page views remain the intended reporting metric. Bump app-shell cache and update synthetic tests. Live receipt remains unverified.

## Progress protection — review pending

- Check the stored version-1 progress before saving or importing. A stale tab prompts learners to copy unsaved notes and reload. Explain the recovery steps in the FAQ and refresh the app shell cache.
- Exercise all 200 course answer keys and simulate two tabs, reset, deleted storage, read failure and an import interrupted by a newer save.

## Learning workspace — review pending

- Consolidate preferences, theme, backup actions, privacy and support into Settings. Move the existing cookie preference control when Settings is open; preserve its original popup and measurement logic. Add mission/reference and accessible native FAQ accordion pages.
- Extend the existing search and dashboard with command/glossary lookup, last opened lesson, bookmarks, private notes, missed-question retries, recommendation preferences, milestone summaries, engineering calculator and downloadable lesson guides. Preserve version-1 backup and lesson IDs.
- Add orthographic orbit controls for four simple analytic lesson solids (drag and repeated arrow controls) and distinct hidden edges/centerlines in the projection schematic. Preserve the verified drawings and STEP models without claiming manufacturing-standard approval.
- No new service, account, dependency, analytics capability or production release.

## Privacy, terms and feedback — review pending

- Add original, plain-language privacy policy and terms of service, a redesigned feedback page with a local-only message draft and public issue link, and shared site-information navigation.
- Preserve course behavior, progress and backup compatibility. Add explicit static allowlist, offline cache entries and support-page regression checks; no new tracking, service, inbox, or paid dependency.
- Policy and terms are drafts for owner, guardian and qualified legal/privacy review; external data practices and retention are not independently verified.

## Visual refresh — review pending

- Introduce a segmented W mark across app, favicon, install manifest and static reading pages.
- Replace repetitive homepage actions with one learning entry, placement check, conditional progress, six units and three featured model links. Add four original reference STEP renders to the homepage and matching project pages.
- Consolidate live styling; remove retired layout rules from the public stylesheet while preserving the existing learning components, privacy controls, routes, historical data and version-1 backups.
- Review the explicit four-image allowlist and updated offline cache. No external image hosts, runtime dependencies, paid services, analytics changes or production deployment.

## Optional page-visit analytics — review pending

- Add a responsive opt-in privacy popup with equal consent choices and accurate no-sale/no-advertising-sharing notice. Configure existing GA4 destination directly from the isolated frame, explicit consent and one sanitized page_view; remove the GTM trigger dependency. Update course privacy text and app-shell cache. Synthetic command tests only; Google delivery requires live verification.

- Prepare owner-approved Google Tag Manager container in an opt-in opaque-origin sandbox with a narrow public route allowlist and no progress payload. No production deployment or GA4 receipt verified. Owner must verify container settings and synthetic event delivery before release.

## Search Console verification — review pending

- Add the owner-authorized Google Search Console URL-prefix ownership marker to the homepage and advance the app-shell cache version. No analytics scripts, tracking cookies, storage changes, or external browser requests added. Verification and sitemap submission require an owner-initiated deployment.

## Release guard authentication repair — review pending

- Authenticate the existing GitHub Pages reviewer-protection check with the built-in job token and job-scoped Actions read access. Missing reviewer protection, malformed responses and API failures still block deployment. No environment settings or release conditions changed.

## Integrated review candidate — local checks passed

- Merge of the previous answer-entry/CSWA patch and the learning-experience redesign; cache updated to v2.3.0-beta. Applied to the confirmed main commit and corrected exam input binding, conflicting regression assertions, and the diagnostic X-centroid signs. Browser smoke, actual CAD rebuild, hosted PR review, and owner-initiated release remain pending.

# Changelog

## Unreleased — Assembly project and guided exploration

- Add original guide-slide assembly, four independent part designs and STEP files, neutral six-instance assembly STEP, four geometry-derived drawings and CAD isometric projection.
- Explore travel, contact, interference and X centroid with a constrained interactive top view; then complete the native assembly and a five-measurement challenge. Inspired by research-supported guided exploration and practice/assessment sequences, not copied designs.
- Nine actual kernel pose intersections agree with analytic overlap, mass and centroid; native mate and browser testing remain pending.

## Unreleased — Transferable CAD course

- Expand all 40 lessons with detailed instruction, hands-on tasks, expected results and troubleshooting; group into six progressive learning modules, with new first-time setup and cross-product tool guidance.
- Generate enriched static lesson pages from the same source; preserve IDs and v1 records, separate study completion from quiz recall, and retain an optional certification index.
- 34 additional CAD-kernel geometry states checked against analytic volumes/centroids. Native software workflow/learner checks pending.

## Unreleased — Research-based expansion (26 December 2026)

- Add configurable drafted enclosure, shelled body, rib, chamfered mirrored posts, blind cuts, driven parameters and three configuration states; now four projects/nine CAD solids.
- Add removed-section sheets derived from planar B-rep intersections, with locator views, hatch, direct annotations and full-sheet download.
- Add guided/challenge modes, feature dependency plans, acceptance checklists, configuration matrix, authoritative resource library and exact asset boundary/cache updates.
- Native SOLIDWORKS rebuild and independent drafting/browser review remain explicit release gates.

## Unreleased — Advanced modeling lab (26 December 2026)

- New dedicated modeling lab, three original multi-feature projects, six independently checked CAD solids and STEP solutions; original HLR orthographic sheets and optional guided workflows.
- Modeling lab navigation and homepage emphasis, responsive challenge layout, feature revision and mass/centroid tests, exact static-file allowlist. Legacy IDs, v1 backups and 102 foundational models unchanged.
- Product reset roadmap and review gates; native SOLIDWORKS rebuild, full drawing review and browser verification remain pending.

## CSWA rebuild practice · review pending

- Added an original two-state elliptical plate rebuild to Concept diagnostic. The learner checks a skipped circular pattern, blind depth, mass and centroid, then follows targeted lesson links. Browser and CAD verification pending.

## Unreleased — model and exam answer entry

- Derive model status from the requested mass or X coordinate. Preserve historical minutes while removing manual exercise timing from readiness.
- Show absolute error and tolerance in the requested units. Identify current and answered exam questions, focus the new prompt and enlarge mobile controls.
- Update the shell cache to v2.3.0-beta and extend synthetic regressions.

## Unreleased — Learning experience (December 2026)

- Refined public learning paths, navigation, layout, contrast, keyboard focus and mobile/tablet styling.
- Replaced model attempt forms with a single measured number and automatic correctness feedback; removed manual time inputs while preserving version-1 records, notes and timed exams.
- Added answer-specific SOLIDWORKS measurement directions and optional browser smoke test. See UX_REVIEW.md for evidence and remaining browser/CAD verification gates.

## Unreleased — engineering validation review (23 December 2026)

- Made model accuracy feedback, readiness and exam scoring use the same inclusive tolerance calculation, including a small allowance for binary floating-point rounding. Preserved scoring thresholds, answers, IDs and version 1 progress compatibility.
- Strengthened Boolean validation with sampled feature containment and no-positive-volume-overlap checks, preventing tiny spurious Z slabs at decimal boundaries. Added tolerance boundary and static/interactive guide consistency regressions.
- Improved the model preview default/reset orientation, grouped coincident drawing callouts, and clarified reproducible analytical/Boolean evidence versus the historical raster result and pending CAD rebuilds. Bumped the app-shell cache version.
- Recorded merged Node.js 24 status, updated backlog and owner actions, and reviewed the separate automation responsibilities.

## Unreleased — GitHub Actions Node.js 24 migration (December 2026)

- Updated both checkout steps to v7.0.1, configure-pages to v6.0.0 and upload-pages-artifact to v5.0.1 (its upload-artifact v7.0.1 dependency uses Node.js 24). Retained deploy-pages v5.0.1, which already uses Node.js 24.
- Preserved full commit SHA pins, the generated `.nojekyll` marker, read-only quality checks and owner-approved release gates. All local validation passed using Node.js 24.

## Unreleased — operating restrictions and release protection (December 2026)

- Uploaded the tested maintenance foundation to the isolated `maintenance/project-foundation` branch using the owner-authorized GitHub browser; verified the remote tree against the local source. Production is pending explicit owner review and approval.
- Established strict zero-cost, project isolation, private-data, authorization and weekly owner review restrictions for every manual and automated run.
- Prepared manual-only deployment with a required-reviewer configuration check, canonical public-repository guards and pinned official GitHub Actions revisions.
- Added public-build file boundaries and synthetic tests against accidental publication of backups, unexpected files and symlinks.
- Audited live repository protection and cost risks; no account settings or permissions changed. Updated the weekly automation and paused unattended starts pending a verifiable no-paid-credit control.

## Unreleased — maintenance foundation (December 2026)

- Established permanent project management, prioritized backlog, engineering validation, metrics, feedback and community strategy.
- Added deterministic Pages assembly, full static sitemap, metadata and internal link checks, with standard GitHub Actions quality gates and scheduled production monitoring.
- Recalculated all 162 signed-prism numerical targets, independently checked Boolean cross-sections, and compared 102 static model schedules with runtime data. Documented missing CAD rebuild evidence.
- Added synthetic backup, storage, model drawing, readiness, exam scoring and timer regressions. Fixed failed-import in-memory replacement and clarified self-reported progress labels.
- Added accessible progress bar labels and keyboard-focusable drawing scroll, a report draft and optional public issue form, an original mass properties checklist and descriptive page metadata.
- Updated service-worker cache version while preserving the public URL and progress key/schema. Verified a synthetic browser lesson, timed exam and JSON export/import roundtrip; configured weekly local Codex maintenance.

## Existing beta — baseline

- Branded GitHub Pages root deployment, 40 guided lessons, 102 model exercises, 10 timed practice exams, static lesson/model routes and browser-only learning storage.
