# Workbench CAD

[Open Workbench CAD](https://workbenchcad.github.io/) — a free, independent CAD study companion in public beta. Learn modeling and design principles through 40 in-depth transferable CAD lessons across six progressive modules, 102 foundational exercises, 10 unofficial timed practice drills, and an advanced modeling lab with four original CAD-kernel part projects (nine states) and a six-instance guide-slide assembly.

- [Fundamentals, CSWA and CSWP learning paths](https://workbenchcad.github.io/#curriculum)
- [Advanced modeling lab](https://workbenchcad.github.io/learn/advanced-modeling-lab/) — real B-rep geometry, orthographic/section sheets, guided or independent projects, STEP solutions and configuration revisions
- [Model exercise library](https://workbenchcad.github.io/models/)
- [Practice exams](https://workbenchcad.github.io/#exams)
- [Mass properties checklist](https://workbenchcad.github.io/learn/mass-properties-checklist/) (unreleased until reviewed)
- [Report an issue](https://github.com/WorkbenchCAD/workbenchcad.github.io/issues/new/choose)

Workbench has no mandatory accounts, backend or paid APIs. Optional Google Analytics measures public page visits only after opt-in; learning data stays on-device and is not sold or shared for advertising. Learning data is stored locally in the browser. Export private backups before clearing site data or changing browsers. Workbench is independent and unofficial, with no affiliation with SOLIDWORKS or Dassault Systèmes. Exercises and exams are original educational examples. Numerical validation checks geometry targets; actual CAD rebuilds and some drawing/workflow checks remain ongoing.

## Learning approach

The recommended sequence is software-neutral. Every lesson includes a concept explanation, equivalent tool names across four CAD applications, a hands-on original task, an expected outcome and troubleshooting. Native software-specific results remain pending; certification topic labels are in a separate optional index.

## Develop the existing site

Requirements: Python 3.9+ and Node.js 20+ (no package installation).

```sh
python3 scripts/build_site.py _site
python3 scripts/check_site.py _site
python3 scripts/validate_geometry.py
python3 scripts/check_boolean_geometry.py
python3 scripts/check_model_pages.py
node tests/regression.cjs
python3 tests/test_build_site.py
node tests/advanced_lab.cjs
python3 -m http.server 8765 --bind 127.0.0.1 --directory _site
```

Open `http://127.0.0.1:8765/`. Build to a new directory for each clean run. The existing upload folders are the source; `_site` is generated. GitHub Pages releases require explicit owner approval, manual workflow dispatch on main, successful quality checks and configured Pages required reviewers. Routine pushes and pull requests run quality checks without deploying. Standard GitHub-hosted runners are [free for public repositories](https://docs.github.com/en/actions/concepts/billing-and-usage); the workflow uses standard Ubuntu, timeouts of five minutes or less, no paid runners or extra retained artifacts, and one-day Pages artifact retention. The twice-weekly availability check is synthetic monitoring.

Read [AGENTS.md](AGENTS.md) before working. See [ROADMAP.md](ROADMAP.md), [BACKLOG.md](BACKLOG.md), [VALIDATION.md](VALIDATION.md), [GROWTH.md](GROWTH.md), [OUTREACH.md](OUTREACH.md), [METRICS.md](METRICS.md), [CHANGELOG.md](CHANGELOG.md), and [OWNER_ACTIONS.md](OWNER_ACTIONS.md). [AUTOMATION.md](AUTOMATION.md) provides the recurring workflow prompt.
