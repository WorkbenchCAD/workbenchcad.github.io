# Nominal engineering drawing upgrade — 26 December 2026

The objective is a uniquely reconstructable part, not a simplified picture. The educational sheets do not specify fabrication tolerances or claim formal ASME/ISO compliance.

## Drawing conventions
- All 162 existing exercise/exam models are reconstructed with Boolean CAD solids before hidden-line removal. Top (+Z), front (−Y) and right (+X) share an orthographic scale in third-angle arrangement; solid and dashed edges are separated, with circular center marks.
- For models with cuts, select a cutting plane through a cut center where a meaningful material intersection exists. Removed sections show the planar B-rep intersection and hatching, not a projection of overlapping primitives. Plane arrows identify the viewing direction.
- Dimensions are nominal millimeters. A base rectangle that matches the model envelope is dimensioned directly in views; remaining features use concise ordinate specifications. Repeated holes with identical diameter, Z limits and operation are grouped. Regular rectangular patterns state first center, pitch and counts once; exact evenly spaced circular patterns state pitch-circle diameter, seed angle and angular spacing; irregular groups retain unique location coordinates. Concentric repeats refer to the prior centers, and repeated cut depths can reference the previous feature thickness.
- A10V1 has ten holes, not eight. Its unique callout is 10X Ø6.8 THRU BASE, 5 columns × 2 rows, initial center (10.2, 6.8), X/Y pitch 25.5. Rib width and rise are dimensioned in right view. Width and length of the base are given once.
- The same sheets appear in runtime exercises, exams and public static pages; standalone SVG download is generated for every ID. The collapsed accessible text equivalent is deliberate, not a second visible dimension schedule.

## Further complexity
WB-A06 Grooved guide roller uses actual tangent shoulder arcs/fillets, 45-degree chamfers, revolved circular-section toroidal relief, stepped revolved bore and four-hole circular pattern. Two original STEP states and two orthographic/section sheets are provided. The full geometry is independently checked by radial first moments (Pappus theorem), cylinder/annulus subtraction and STEP reimport.

| State | Volume (mm³) | Mass (g) | Z centroid (mm) |
|---|---:|---:|---:|
| A | 65026.19333 | 175.57072 | 21.79825 |
| B | 70083.67576 | 189.22592 | 24.90588 |

## Validation and limitations
All 162 B-rep volume/centroid comparisons passed; HLR geometry bundles are generated with circular arcs preserved where available, other curves sampled at 0.02 mm display deflection. All 162 SVG sheets parse and each grouping preserves the source feature count and pattern centers; the rail's diameter appears only once on the drawing. 102 static source schedules still independently match original data, and the public build replaces the old display with the new engineering sheet. Eleven advanced part states have checked STEP hashes. Existing progress and answers remain unchanged. Native software feature histories, rigorous standards review, human reconstruction of every sheet and browser/mobile usability testing remain pending. The broader advanced lab's previous drawings have not all been redimensioned during this iteration.

## Reference guidance
- Daniel Frey and David Gossard, MIT OCW, Engineering Drawing and Sketching: https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/pages/related-resources/drawing_and_sketching/
- California State University Sacramento, Engineering Graphics, Chapter 8 Dimensioning: https://athena.ecs.csus.edu/~ysuh/EGTextbook/Ch8-Dimensioning.html
- Engineering Working Drawing Basics: https://s3vi.ndc.nasa.gov/ssri-kb/static/resources/Engineering%2BWorking%2BDrawing%2BBasics.pdf
- Siemens engineering drawing guidance: https://www.plm.automation.siemens.com/media/global/en/Siemens-PLM-Top-Techniques-for-Creating-Production-Ready-CAD-Drawings-wp-61044-A4_tcm27-10547.pdf
