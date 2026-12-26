# Workbench product reset — 26 December 2026

## Feedback and response

A CSWP learner identified superficial lessons, nonstandard schematic drawings, and repetitive low-complexity exercises. This is a product-quality issue, not a marketing problem. Pause outreach until independent CAD users have reviewed the rebuilt content. Keep legacy IDs/progress and label legacy materials as foundational/schematic rather than presenting variants as deep advanced practice.

## Research and scope

Official certification objectives (reviewed 26 Dec 2026):
- [CSWA Design Associate](https://www.solidworks.com/certifications/cswa-design-associate): practice constrained sketches, offset/convert/trim, boss/cut extrude/revolve/sweep/loft, fillets, chamfers, patterns, material/mass properties, assembly mates/reference geometry and drawing annotations.
- [CSWP Design Professional](https://www.solidworks.com/certifications/solidworks-design-professional): Segment 1 concentrates on parametric construction and modifications; Segment 2 on configurations, design tables and feature edits; Segment 3 on assembly construction, mates, motion, interference and coordinate-based mass properties. The official objectives are the coverage reference; do not copy sample exam questions or promise passage.
- [SOLIDWORKS 2026 loft feature help](https://help.solidworks.com/2026/english/SolidWorks/sldworks/c_Lofts_top.htm), [start/end constraints](https://help.solidworks.com/2026/english/solidworks/sldworks/t_Loft_with_Start_End_Constraints.htm), [sweep PropertyManager](https://help.solidworks.com/2026/english/SolidWorks/sldworks/r_swept_boss_base_property_manager.htm), [guide curves](https://help.solidworks.com/2024/english/solidworks/sldworks/c_Recommendations_Lofts_Guide_Curves.htm).

What makes an independent product worthwhile alongside official lessons:
1. Practical tasks from drawings, with enough information to build without hints.
2. Guided feature workflow optional, never substituting for a real build.
3. Nontrivial design changes that preserve a feature tree, unlike scaled copies of a simple part.
4. Repeatable verification from real model geometry, numeric values, and original reference models.
5. Focused misconceptions and troubleshooting; no inflated lesson-count or certification-readiness claims.

## Research-based expansion

See [CAD_LEARNING_RESEARCH.md](CAD_LEARNING_RESEARCH.md) for the research synthesis and quality rubric. Added WB-A04 (draft, shell, rib, chamfer, mirror, blind cuts, dependent parameters, three configurations), four removed-section sheets, independent mode, dependency plans and acceptance checks. Four original projects and nine valid CAD solids are now in the review candidate. Actual native builds and drafting review remain pending; assembly and advanced feature coverage are not yet complete.

## Ordered coverage roadmap (not a delivery claim)

| Priority | Original project concept | Skills / acceptance |
|---|---|---|
| P0 — first lab | Bearing bushing, offset duct, swept elbow | 3 projects/6 solids; revolve/cut, loft/cut, sweep/cut, reference planes/axes, offset entities, circular patterns, parametric changes. CAD-kernel evidence complete; native rebuild and independent drawing review pending. |
| P0 — expand sketch/drawing | Cam follower plate, eccentric bracket | Fully defined sketches, construction geometry, splines/ellipses, offset/convert/trim, tangent arcs; proper section/detail views, center marks, dimension leaders, datum conventions. Independently build from sheet alone. |
| P0 — multi-feature parts | Motor mount, electronics enclosure, ribbed housing | Fillets, chamfers, draft, shell, ribs, Hole Wizard, mirror, linear/circular/fill patterns, end conditions. Edge treatment and constraints verified in actual CAD. |
| P0 — advanced feature shapes | Guide-curve transition, variable section sweep, compound curves | Loft guide curves, connectors, profile synchronization, plane at angle, 3D sketches, sweep options; inspect failed rebuilds and topology. |
| P0 — CSWP segment 1 | Parameterized fixture family | Global variables, equations, linked dimensions, at least three revisions with intentionally independent dimensions; native file + rebuild log. |
| P0 — CSWP segment 2 | Configuration family | Configurations, feature suppression, reorder dependencies, design tables and material/mass properties. Native parametric files required, not just STEP. |
| P0 — CSWP segment 3 | Mechanical slide and clamp assembly | Component references, standard/advanced mates, degrees of freedom, limits, motion, replacement, interference and assembly coordinate system. Native assembly and reproducible checks required. |
| P1 — supplementary | Sheet metal bracket; welded frame; surfaced cover; multibody casting mockup | Bend allowances/flat pattern, weldments, boundary/surface knit, split/combine/intersect; explicitly distinguish optional specializations from core exams. |
| P1 — timed practice | Original multi-stage part and assembly cases | Representative objectives, independent solution set, calibrated difficulty, no claim of actual official exam equivalence. |
| P1 — UI | Integrated learning workspace | Guided vs challenge, progressive disclosure, searchable skill map, readable downloadable sheets, mobile and keyboard, reliable local progress/backups. |
| P2 — pilot | 3–5 independent CAD learners | Test drawing alone first, then walkthrough, then revision; record anonymized ambiguities, rebuild problems, and time-to-resolution. No outreach until owner approves. |

## Release quality gates

A new exercise must have an original brief, unambiguous datums and units, CAD solids/assemblies, fully dimensioned reference sheet, an independent check, walkthrough and solution, and a meaningful revision. Use geometry-derived projections, not generated images. Explicitly label verification level: analytical, CAD-kernel, native rebuild, independent human review. Do not use “certified” or “standards compliant” for sheets until qualified review. Numeric correctness is necessary but not sufficient for a correct feature tree.

For the first lab: CadQuery 2.7.0/OCP B-reps are one valid solid per state; STEP round-trip valid and agrees with independent volumes. Static SVG uses exact HLR geometry approximated by 0.02 mm chordal deflection for display. Orthographic views are aligned, share scale, show hidden lines and overall dimensions; individual details given in coordinate schedules. This is not a full production ASME/ISO drawing package (section/detail views, full feature-level callouts and tolerances still need improvement). Review all six native SOLIDWORKS builds, including feature references, dimensions, centroid coordinate frame and revisions before recommending lab to CSWP students.

No new costs; no account, vendor integration, analytics, copied exams or outreach. Production release requires owner approval.
