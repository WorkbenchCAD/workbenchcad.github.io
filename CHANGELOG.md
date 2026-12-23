# Changelog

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
