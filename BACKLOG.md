## P2 — Placement-check usability and diagnostic quality

- Review · Present one question at a time, a position indicator and answered count; backtracking retains answers in the current form and blanks count as review. Replace giveaway distractors with plausible CAD misconceptions. Explain results and permit a clean retake; no saved progress or mastery changes.
- Blocked · Real candidate browser/keyboard and learner validation: automated synthetic route and grading tests pass, but Chromium is unavailable locally. Owner review and protected release remain required.

## P1 — Learning experience and repository polish

- Review · Compact white-first homepage, original beginner model diagram, first-model volume checks, continue/resume, optional local spaced review, collapsible curriculum units, concise project links and mobile drawing access; retire redundant display helpers and stale visual-test assumptions.
- Blocked · Candidate browser validation: Chromium executable absent locally; novice study and native CAD checks remain separate review gates.

## P1 — White/blue visual polish and redundant controls

- Review · White/slate/blue interface; accessible theme token contrast, distinct reading/diagram/practice surfaces, simplified lesson controls, collapsed secondary tools, and single next-lesson footer. Synthetic checks across all 40 lessons pass.
- Blocked · Real desktop/mobile visual and keyboard review of the new release; executable unavailable. Owner reviews and deploys separately.

## P1 — Guided learning experience (community feedback)

- Review · Prominent start/resume, compact curriculum rows with next concept highlight, ordered lesson actions, per-question unit review links, and optional projects with exact concept references. All synthetic route, content and progress regressions pass.
- Blocked · Visual and interaction review in a real browser at 320, 390, 768 and 1440 px. The new focused browser test is ready; executable unavailable in this workstation. Owner review before release and outreach.

## P1 — Visitor tracking removal

- Review · Remove the tracking client and all runtime, CSS, UI, tests and CSP permissions. Owner requests removal of the external property. Confirm after protected owner deployment; retain no new tracking.

# Prioritized backlog

## P0 — Assembly capstone and learning-platform benchmark

- Review · WB-A05 six-instance guide slide; four CAD-kernel part B-reps, four dimensioned sheets, neutral reference assembly STEP, nine pose/interference checks, interactive predict/explore lesson, independent acceptance test and prerequisite links.
- Blocked · Native assembly mate/limit verification and independent learner/drawing review. Geometry verification is not motion-solver verification.

## P0 — Transferable CAD curriculum

- Review · All 40 existing lessons expanded into six dependency-ordered modules, original hands-on tasks, analytical outcomes, troubleshooting, cross-CAD equivalent commands and official reference links. No-JS static lesson rendering uses the same source. Correct quizzes no longer automatically mark a lesson studied; historical completion preserved.
- Blocked · Native verification in all four CAD applications, actual learner usability, drawing and assembly rebuilds; continue native exercise validation before outreach.

## P0 — Product reset after CSWP learner feedback

- Review · Four original advanced lab projects, nine CAD-kernel valid B-reps, eight HLR/removed-section sheets, independent volume checks, STEP results, detailed workflows, guided/challenge modes, parameter and configuration revisions, and mass/centroid feedback. Research-driven enclosure includes draft, shell, rib, chamfer, mirror and blind holes.
- Blocked · Native SOLIDWORKS rebuilds for all nine states, independent drawing review (section/detail/feature callouts and reconstruction from sheets alone), actual learner browser testing.
- Ready after validation · Expand sketch/drawing depth, Hole Wizard, fillets, complex lofts/sweeps, advanced configuration/equation edits and genuinely mated assemblies. See PRODUCT_REBUILD.md. Pause community pilot until accuracy gates pass.

## Release guard authentication · review pending

- P0 deployment reliability · Workflow run 51913554225 passed quality but failed unauthenticated environment API verification with HTTP 403. Authenticated read-only guard fix and five fail-closed fixture checks completed; review PR and owner-initiated release pending.

## CSWA rebuild practice · review pending

- Review · Added an original two-state elliptical plate rebuild to Concept diagnostic. The learner checks a skipped circular pattern, blind depth, mass and centroid, then follows targeted lesson links. Browser and CAD verification pending.

## Answer entry review

- P0 scoring and persistence · Review. Model answers use the existing inclusive tolerance with a 1% readiness cap. Synthetic v1 saves retain historical minutes.
- P1 mobile and accessibility · Review. Numeric labels, exam navigation and focus requests have regression coverage. Browser layout and assistive technology checks remain pending.

Status key: Ready = eligible; Blocked = dependency or owner approval; Review = implemented locally pending PR/CI; Done = verified and merged. Work on one eligible item per run.

| Priority | Task | Acceptance criteria | Status |
|---|---|---|---|
| P0 | Review maintenance branch and release protection | Owner reviews the uploaded isolated branch; checks green; owner configures protected Pages reviewer and main rules before deployment | Foundation and Node.js 24 PRs merged; reviewer protection observed. Confirm main rules and approve any future release · OA-5 |
| P0 | Migrate GitHub Actions off Node.js 20 | All direct and composite action dependencies use Node.js 24, full SHA pins and release gates are retained, local and PR quality checks pass | Done · PR #2 merged at 936eeac; main quality run 51206749848 passed. Release-only runtime verification pending · OA-9 |
| P0 | Learning experience overhaul | One numeric field per model, no manual time input, specific measurement guidance, clear navigation, preserved v1 records and browser/layout validation | Review · implemented and local tests pass; browser execution blocked; PR and release pending · OA-10 |
| P0 | Enforce zero-additional-cost automation | Owner confirms a hard no-paid-credit limit that covers scheduled starts; prompt restrictions verified; resume weekly run only when guaranteed | Blocked · OA-6 |
| P0 | Actual CAD rebuild validation, starting with B01–B10 then intermediate/advanced cores and exam variants | Independent CAD file or reproducible feature tree, dimensions, density, mass/centroid and screenshot or written result per ID; identify workflow issues; no public proof claim without evidence | Blocked · no existing authorized CAD environment available in this run · OA-2 |
| P0 | Boolean geometry independent check | Check ordered geometric unions/cuts for all variants with independently integrated cross-sections; inspect feature-level containment and assembly CAD behavior | Review · all 162 pass sampled feature containment and non-overlap checks; actual CAD checks pending |
| P0 | Drawing/static schedule cross-check | Map 102 static feature schedules to data, verify dimensions/density/depths and independently inspect schematic projections; fix mismatches with regression | 102/102 static schedules match; five representative projections and preview reviewed; coincident dense callout fix Review; exhaustive projection review Ready |
| P0 | Harden progress persistence | Test real browser reload and backup export/import with synthetic v1 history, disabled/quota storage, malformed import, active timer, concurrent tabs; no data loss | Single-tab browser reload, real v1 export/import and malformed input passed; stale-tab guard and synthetic import/reset tests in review. Native concurrent tabs, quota/disabled storage and simultaneous writes remain open |
| P1 | Mobile and accessibility | Keyboard navigation, focus, forms, timer, contrast, screen reader and 320/390/768px layouts including drawings and controls; document WCAG gaps and fix critical findings | 80 Chrome route/viewport combinations, keyboard menu/focus and skip link passed; screen reader, contrast and physical devices Ready |
| P1 | Browser integration and offline update | Automated isolated browser smoke for all app routes, timers and import/export; check service worker updates and offline recovery; no stale shell after release | Chrome cached shell and offline model navigation passed; update between versions and other browsers Ready |
| P1 | Security and privacy | Review DOM escaping, import constraints, CSP and storage behavior; verify all requests are same-origin apart from explicit links; audit mixed content and public-file contents | Static checks and sample browser same-origin requests passed; full DOM/storage audit Ready |
| P1 | External resource links | Check official links with redirects and confirm certification claims against current official objectives; avoid automated excessive requests | Ready |
| P2 | Index and search visibility | Confirm deployed canonical, robots, sitemap and original useful reference page; periodically inspect indexing if owner approves a search dashboard | Review · Search Console URL-prefix verification prepared; verify after owner deployment and submit existing sitemap |
| P2 | Feedback triage | Public issue form visible, account-free draft usable, five categories, no required identity fields; review public-safe reports weekly | Draft, no form submission, identity warning, link and five issue categories verified; posting deliberately excluded |
| P2 | Privacy-friendly metrics | Record confirmed numbers from permitted sources with period/definitions, or mark unavailable; approve any measurement service first | Blocked · OA-3 |
| P2 | Community pilot | M2/M3 review, owner approves pilot channels, collect voluntary aggregate feedback and no personal records | Blocked · OA-4 |
| P3 | New original learning content | One independently solved, clearly labeled, tested, accessible CAD concept/exercise per PR after accuracy work | Ready after P0 tasks |

## Maintenance review (23 December 2026)

- P0 scoring precision: inclusive tolerance boundaries at 0.01, 1 and 5% now pass consistently across model feedback, readiness and exams. Regression covers all 162 targets and all ten exams. Review pending.
- P0 engineering validation: sampled each feature contribution; checked 40 static/interactive lesson guides, workflow steps, model references and concept answer structure. Review pending.
- P0 modeling evidence: prioritize B01–B10 actual SOLIDWORKS rebuilds before stronger accuracy claims. Document each independently with feature tree, material, mass/centroid, and tolerances.

## Previously completed foundation (merged)

- Permanent project instructions, roadmap, backlog, outreach, validation, metrics, change and owner action records.
- All 162 signed-prism and independent Boolean cross-section checks passed; 102 model static feature schedules match runtime data.
- Build, 147-page link/index/accessibility/security checks, JS syntax and regression suite; deployment gate and scheduled availability check.
- Import write-before-state-change, clarify self-reported progress, label progress bars, feedback guide and public issue form, metadata and original reference article.

## Visual refresh — review pending

- Review · Segmented Workbench W, original STEP-derived model renders, reduced homepage duplication, consolidated public CSS and reading-page branding. Local build and regression checks passed. Actual desktop/mobile browser review is still required before release.

## Privacy, terms and feedback — review pending

- Review · Three public support pages, common footer, local-only feedback preparation, exact allowlist, offline shell and automated checks. Before release, review policy accuracy, child privacy requirements, actual external retention, safe contact arrangements and mobile/keyboard behavior.

## Learning workspace — review pending

- Review · Settings, mission and references, FAQ accordion, last opened lesson, notes, bookmarks, wrong-answer review, expanded search, progress summaries, preference-aware references, calculator, study guide, updates and four analytic orbit illustrations. Automated fixtures pass; actual browser/mobile interaction and independent CAD interpretation review pending.
