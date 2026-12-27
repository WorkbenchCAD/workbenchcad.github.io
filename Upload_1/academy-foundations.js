'use strict';
// Optional placement check; never marks course concepts mastered.
const PLACEMENT=[
['U1',AQ('Which orthographic view shows a hole along its axis as a circle?','A view looking down the hole axis|Any side view|A perspective view only',0,'Projection along the axis exposes the circular opening.')],
['U1',AN('Convert 2.5 cm to mm.',25,'One centimeter is 10 mm.')],
['U2',AQ('A circle has a diameter but its center floats. What remains to define?','Center position|Another diameter|Material',0,'A diameter controls size, not center location.')],
['U2',AQ('A hole must remain 10 mm from a moving edge. Which constraint expresses that?','Distance to that edge or an appropriate parametric datum|Fixed absolute coordinate regardless of plate width|Fixed arbitrary screen position',0,'Reference the design requirement, not an accidental position.')],
['U3',AQ('A stepped axially symmetric shaft is most directly created by what?','Revolve a section about its axis|Sweep a circle along a zigzag|Loft arbitrary disconnected faces',0,'A revolve expresses radial and axial dimensions.')],
['U3',AQ('A cut must continue through the part after an increase in stock thickness. Choose what?','Through all|Depth equal to original thickness only|Blind 1 mm cut',0,'A through-all termination is intended to remove through the part.')],
['U4',AQ('A duct transitions from a rectangle to a circle at an offset station. Which operation is a good starting point?','Loft between profiles|Fillet a corner|Circular pattern',0,'A loft relates different cross sections at different stations.')],
['U4',AQ('A constant cross-section follows a curved path. Choose what?','Sweep|Revolve around a fixed axis only|Chamfer',0,'A sweep carries a profile along a path.')],
['U5',AN('Volume 4000 mm³ and density 0.0027 g/mm³. Mass in grams?',10.8,'Mass = volume × density.')],
['U5',AQ('Three dependent dimensions need to follow one width value. What is most suitable?','A named parameter and expressions|Independent unlinked dimensions|Three different materials',0,'A single driver defines the intended relationship.')],
['U6',AQ('A rigid component has six free degrees of freedom. An ideal hinge should retain how many?','One rotational freedom|None|Six',0,'The constraints permit only intended rotation.')],
['U6',AQ('A drawing specifies four identical holes. What is efficient and unambiguous?','A quantity diameter callout plus sufficient location dimensions|Four conflicting diameters|A picture without dimensions',0,'Size is stated once, with independent locations defined.')]
];
for(const [,q] of PLACEMENT)academyReorder(q);
function academyPlacement(){return '<div class="academy"><div class="academy-pagehead"><h1>Find your starting point</h1><p>Try 12 questions across the six units. This low-stakes check recommends what to study; it does not count toward course completion or certification.</p></div><section class="academy-quiz"><form class="academy-form" data-form="placement">'+PLACEMENT.map(([,q],i)=>academyQuestion(q,i)).join('')+'<button class="primary">See recommended starting point</button><div class="academy-result" aria-live="polite"></div></form></section></div>'}
function placementSubmit(f,d){let groups=ACADEMY.map(u=>({u,total:0,correct:0}));let result=PLACEMENT.map(([id,q],i)=>{let ok=academyGrade(q,d,i),g=groups.find(g=>g.u.id===id);g.total++;g.correct+=Number(ok);return ok});let first=groups.find(g=>g.correct<g.total);f.querySelector('.academy-result').innerHTML='<h2>'+result.filter(Boolean).length+' / '+PLACEMENT.length+' correct</h2><p>'+ (first?'Recommended: start with '+esc(first.u.title)+'.':'Strong foundation on this short check. Explore the course and try its independent transfer questions.')+'</p>'+aLink('Start '+(first?first.u.title:'curriculum'),first?'unit:'+first.u.id:'learn','primary')+groups.map(g=>'<p>'+esc(g.u.title)+': '+g.correct+'/'+g.total+'</p>').join('')+'<h3>Explanations</h3>'+PLACEMENT.map(([,q],i)=>'<div class="academy-feedback '+(result[i]?'correct':'incorrect')+'"><strong>'+ (i+1)+'. '+(result[i]?'Correct':'Review')+'</strong><p>'+esc(q.why)+'</p></div>').join('')}
const TOOL_MAP=[
['C06','Sketch relations','Sketch constraints','Sketch constraints','Sketcher constraints'],
['C09','Offset Entities / Convert Entities','Offset / Project','Offset / Use','Offset geometry / External geometry'],
['C11','Extruded Boss/Base','Extrude (Join or New Body)','Extrude (Add or New)','Pad'],
['C12','Extruded Cut','Extrude (Cut)','Extrude (Remove)','Pocket'],
['C13','Revolved Boss/Base','Revolve (Join or New Body)','Revolve (Add or New)','Revolution'],
['C14','Revolved Cut','Revolve (Cut)','Revolve (Remove)','Groove'],
['C15','Fillet','Fillet','Fillet','Fillet'],
['C16','Chamfer','Chamfer','Chamfer','Chamfer'],
['C17','Linear/Circular Pattern; Mirror','Pattern; Mirror','Linear/Circular pattern; Mirror','Linear/Polar pattern; Mirrored'],
['C18','Reference Geometry: Plane','Construction Plane','Plane','Datum Plane'],
['C19','Reference Geometry: Axis','Construction Axis','Mate connector / axis reference','Datum Line'],
['C20','Lofted Boss/Base or Cut','Loft','Loft','Additive/Subtractive Loft'],
['C21','Swept Boss/Base or Cut','Sweep','Sweep','Additive/Subtractive Pipe'],
['C22','Shell','Shell','Shell','Thickness'],
['C23','Draft; Rib','Draft; Rib','Draft; Rib','Draft; additive features'],
['C24','Hole Wizard','Hole','Hole','Hole'],
['C25','Measure','Measure','Measure','Measure'],
['C26','Mass Properties','Properties / Physical Material','Mass properties / Assign material','Measure / material tools'],
['C28','Equations','Change Parameters','Variables / expressions','Expressions'],
['C29','Global Variables','User Parameters','Variable Studio / Variable','Spreadsheet aliases / expressions'],
['C30','Configurations','Configurations','Configurations','Configuration/parameter workflows vary by version'],
['C32','Move Face / Delete Face','Direct modeling / Press Pull','Move face / Delete face','Part workbench tools'],
['C33','Mates','Joints','Mates','Assembly joints (version dependent)']
];
function toolCrosswalk(){return '<div class="academy"><div class="academy-pagehead"><h1>CAD tool cross-reference</h1><p>The same modeling intent can have different command names. These are common equivalents, not a guarantee of identical capabilities; options and availability vary by software version and workbench.</p></div><section class="academy-unitblock"><div class="tablewrap"><table><thead><tr><th>Concept</th><th>SOLIDWORKS</th><th>Fusion</th><th>Onshape</th><th>FreeCAD</th></tr></thead><tbody>'+TOOL_MAP.map(([id,...names])=>'<tr><th scope="row"><a href="#concept:'+id+'">'+esc(academyLesson(id).title)+'</a></th>'+names.map(n=>'<td>'+esc(n)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section><p>'+aLink('Official learning sources','mission')+'</p></div>'}
function lessonTools(id){let row=TOOL_MAP.find(t=>t[0]===id);return row?'<details class="academy-toolnames"><summary>Find this tool in your CAD software</summary><dl>'+row.slice(1).map((n,i)=>{let name=WB_SOFTWARE[i+1],preferred=state.workspace.software===name;return '<dt'+(preferred?' class="wb-preferred"':'')+'>'+name+(preferred?' · preferred':'')+'</dt><dd>'+esc(n)+'</dd>'}).join('')+'</dl><p class="small">Names and availability may vary by version.</p></details>':''}
