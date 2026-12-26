# Workbench learning experience review — 25 December 2026

Baseline: canonical main `86e29add361a5d5217abfe72f7ab80dfb996a433` (PR #3 merged). This is an isolated review candidate; production has not changed.

## Comparative benchmark (public documentation, not logged-in product testing)
| Platform / primary source | Useful pattern | Workbench decision |
|---|---|---|
| [Khan Academy: practice](https://blog.khanacademy.org/how-should-people-practice-on-khan-academy/) | Optional help during practice; explanations after checking | Hide hints and targets on demand; direct correctness feedback and retry. |
| [Onshape Learning Center navigation](https://learn.onshape.com/support), [tutorial exercises](https://cad.onshape.com/help/Content/Home/explore_onshape.htm) | Clear course positions, forward/back navigation and explicit checking | Lesson numbering and path jump; previous/next model navigation; one check button. |
| [Autodesk Foundations](https://help.autodesk.com/view/ACD/2026/ENU/?contextId=ACD_FOUNDATIONS_LANDING) | Progressive practical workflows and explicit steps | Build from the feature schedule, set units/material, rebuild, measure. |
| [Brilliant: interactives](https://brilliant.org/help/features/how-do-i-use-interactives-on-brilliant/) and [practice and feedback](https://brilliant.org/help/schools-and-educators/differentiation-guide/) | Input appropriate to task and a chance to retry | Numeric input with unit suffix; corrective feedback without a compulsory form. |
| [Codecademy: lessons vs projects](https://help.codecademy.com/hc/en-us/articles/14298560842267-How-Lessons-and-Projects-Differ-in-Codecademy-s-Learning-Environment) | Automatic checks in guided exercises; less guidance in assessment | Record checked model progress automatically; preserve timed exam rules and post-exam results. |
| [SOLIDWORKS Mass Properties help](https://help.solidworks.com/2025/english/SolidWorks/sldworks/HIDD_MASSPROPERTY_TEXT_DLG.htm?id=4.9.6.1), [measurement options](https://help.solidworks.com/2024/English/SolidWorks/Sldworks/HIDD_MEASURE_OPTIONS.htm) | Correct command, units, selection, recalculation and coordinate reference | Tell learners which measured quantity to report, in which units, and how to interpret X. |
| [W3C labels and instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions) | Persistently available labels and minimal task-relevant directions | Accessible label/description, textual feedback, keyboard focus and larger controls. |

These are pattern-level observations from public first-party material. No proprietary layouts, questions, illustrations or exam content were copied. No accounts/trials were created; gated screens were not tested.

## Scope and decisions
- Simplified the public landing page, learning paths, shared navigation, mobile/tablet drawer, static-page styling, cards, forms, focus rings, theme colors and spacing. Retained original Workbench artwork and content.
- Model exercises: one required decimal field with visible g or mm units, one check button, immediate inline feedback, model-specific measurement types, optional strategy and hints, quick jumps between drawing and input. Keep the 3D preview, original schedules, geometry and all original exercises.
- A successful model check changes status to passed; an incorrect check changes it to needs-work. Latest submitted numeric result determines current model readiness. Previously saved notes and minutes are retained, not requested. Existing manual-only completion records remain in backups and appear as historical completion counts rather than verified results.
- Correct lesson knowledge checks mark that lesson studied automatically. Existing manual study checkbox is still available; diagnostics do not mark lessons studied.
- Remove time entry from all new model, custom, planner and Canvas forms; course history remains viewable and exportable. Planner counts tasks, not minutes. Existing version-1 schema fields are retained (new optional course/planner/custom records use 0 for legacy minutes). Timed exams keep their timers and automatically recorded duration. Suggested study time may remain on static educational pages, not an input.
- No numerical target, geometry data, lesson guides, static lesson/model page content, exam IDs/questions/answers, localStorage key or backup version changed. Service worker shell cache bumped to v2.3.0-beta in the integrated candidate.
- No third-party runtime requests, analytics, tracking, auth, paid service, permission change, production release or outreach.

## Test evidence
Existing CI-equivalent local checks: all 162 analytical and sampled Boolean geometry targets, 102 static model schedules, 40 lesson links, 10 timed exam scoring suites, all app JavaScript syntax checks, 3 publication-boundary checks, 147 built HTML pages and 1,232 internal links pass. Added regression checks for every library model's single-field markup and answer semantics, missing/invalid inputs, legacy history preservation, correct/incorrect checks, no time-entry forms, label/live feedback and simulated storage failure rollback.

Static contrast sampling (WCAG formula): light body text 14.70:1, muted text 6.41:1, primary button 5.96:1, accent badge 5.24:1, field border on white 3.65:1; dark text 12.35:1, muted 8.01:1, accent badge 7.04:1, field border 4.76:1. These checks do not establish full WCAG conformance. Responsive rules at 640, 900, 1150 px, labeled fields, visible focus, mobile drawer dismissal, and scrollable drawings are implemented.

**Blocked:** existing Playwright package is installed but Chromium executable is absent; no actual candidate browser render or interaction was verified. Added optional `tests/browser_smoke.py` for 96 route/viewport combinations (19 app routes + 5 static routes × 4 widths), keyboard focus/menu, numeric submission, legacy persistence, quiz completion, timed exam navigation and scoring, plus desktop/mobile/dark screenshots. Run with an existing locally installed Chromium and Playwright, no paid services or new CI dependency. Screen reader, cross-browser, physical-device, full WCAG and actual SOLIDWORKS rebuild verification remain pending. Previously reported numerical evidence is not actual CAD rebuild evidence.

## Release gate
Review patch against current main; run CI and the optional browser suite when existing browser access is available. Fix failures before release. Require explicit owner approval for production deployment. Hold outreach until the owner-approved release is visually verified and representative CAD rebuild evidence is recorded.
