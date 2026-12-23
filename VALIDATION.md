# Engineering validation and production audit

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
