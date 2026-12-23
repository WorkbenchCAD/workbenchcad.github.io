# Prioritized backlog

Status key: Ready = eligible; Blocked = dependency or owner approval; Review = implemented on branch pending PR/CI; Done = verified and merged. Work on one eligible item per run.

| Priority | Task | Acceptance criteria | Status |
|---|---|---|---|
| P0 | Review maintenance branch and release protection | Owner reviews the uploaded isolated branch; checks green; owner configures protected Pages reviewer and main rules before deployment | Uploaded and tested locally; owner review and CI pending · OA-1, OA-5 |
| P0 | Migrate GitHub Actions off Node.js 20 | All direct and composite action dependencies use Node.js 24, full SHA pins and release gates are retained, local and PR quality checks pass | Review · local suite passed; PR CI and future owner-approved deployment verification pending |
| P0 | Enforce zero-additional-cost automation | Owner confirms a hard no-paid-credit limit that covers scheduled starts; prompt restrictions verified; resume weekly run only when guaranteed | Blocked · OA-6 |
| P0 | Actual CAD rebuild validation, starting with B01–B10 then intermediate/advanced cores and exam variants | Independent CAD file or reproducible feature tree, dimensions, density, mass/centroid and screenshot or written result per ID; identify workflow issues; no public proof claim without evidence | Ready when CAD software available |
| P0 | Boolean geometry independent check | Check ordered geometric unions/cuts for all variants with independently integrated cross-sections; inspect feature-level containment and assembly CAD behavior | Cross-section comparison passed; feature-level CAD checks pending |
| P0 | Drawing/static schedule cross-check | Map 102 static feature schedules to data, verify dimensions/density/depths and independently inspect schematic projections; fix mismatches with regression | All static schedules passed; projection visual review Ready |
| P1 | Harden progress persistence | Test real browser reload and backup export/import with synthetic v1 history, disabled/quota storage, malformed import, active timer, concurrent tabs; no data loss | Synthetic real-browser roundtrip and logic checks pass; concurrent tabs and additional browser cases Ready |
| P1 | Mobile and accessibility | Keyboard navigation, focus, forms, timer, contrast, screen reader and 320/390/768px layouts including drawings and controls; document WCAG gaps and fix critical findings | Ready |
| P1 | Browser integration and offline update | Automated isolated browser smoke for all app routes, timers and import/export; check service worker updates and offline recovery; no stale shell after release | Ready |
| P1 | Security and privacy | Review DOM escaping, import constraints, CSP and storage behavior; verify all requests are same-origin apart from explicit links; audit mixed content and public-file contents | Ready |
| P1 | External resource links | Check official links with redirects and confirm certification claims against current official objectives; avoid automated excessive requests | Ready |
| P2 | Index and search visibility | Confirm deployed canonical, robots, sitemap and original useful reference page; periodically inspect indexing if owner approves a search dashboard | Review |
| P2 | Feedback triage | Public issue form visible, account-free draft usable, five categories, no required identity fields; review public-safe reports weekly | Review |
| P2 | Privacy-friendly metrics | Record confirmed numbers from permitted sources with period/definitions, or mark unavailable; approve any measurement service first | Blocked · OA-3 |
| P2 | Community pilot | M2/M3 review, owner approves pilot channels, collect voluntary aggregate feedback and no personal records | Blocked · OA-4 |
| P3 | New original learning content | One independently solved, clearly labeled, tested, accessible CAD concept/exercise per PR after accuracy work | Ready after P0 tasks |

## Completed on this branch (review pending)

- Permanent project instructions, roadmap, backlog, outreach, validation, metrics, change and owner action records.
- All 162 signed-prism and independent Boolean cross-section checks passed; 102 model static feature schedules match runtime data.
- Build, 147-page link/index/accessibility/security checks, JS syntax and regression suite; deployment gate and scheduled availability check.
- Import write-before-state-change, clarify self-reported progress, label progress bars, feedback guide and public issue form, metadata and original reference article.
