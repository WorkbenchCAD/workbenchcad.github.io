'use strict';
// Optional placement check; never marks course concepts mastered.
const PLACEMENT=[
['U1',AQ('A cylindrical through-hole is perpendicular to the top face of a plate. Which orthographic view shows its circular opening at true size?','Top view|Front view|Right-side view',0,'Looking along the hole axis shows the true circular opening. The other principal views look across the axis.')],
['U1',AN('Convert 2.5 cm to mm.',25,'One centimeter is 10 mm.')],
['U2',AQ('A circle has a fixed diameter, but its center can move freely in both sketch directions. Which dimensions fully locate the center?','Two independent in-plane location dimensions|One horizontal distance to the origin|One vertical distance to the origin',0,'A fixed diameter controls size. The center still has two independent translational degrees of freedom.')],
['U2',AQ('A hole center must stay 10 mm from the right edge as plate width changes. Which dimension best preserves that requirement?','A 10 mm horizontal distance from the center to the right edge|A fixed distance from the left edge using the current plate width minus 10 mm|A fixed X coordinate relative to the original sketch origin',0,'Referencing the right edge directly maintains the specified offset when width changes.')],
['U3',AQ('Which single feature directly creates an axially symmetric stepped shaft with sharp shoulders from its dimensioned axial half-section?','Revolve the half-section about its centerline|Extrude the largest circular cross-section for the entire shaft length|Loft between circular profiles at the two shaft ends',0,'Revolving the complete axial half-section preserves each specified diameter, shoulder and axial length.')],
['U3',AQ('A hole must pass through a plate even when its thickness increases. Which cut termination best preserves that intent?','Through all|Blind depth equal to the current plate thickness|Blind depth equal to the current thickness plus 1 mm',0,'Through all follows the solid thickness; a fixed depth, even with a small allowance, may no longer pass through after an edit.')],
['U4',AQ('A duct needs to transition from a rectangular cross-section to a circular one at a different station. Which feature best expresses that change?','Loft between the rectangular and circular profiles|Sweep the rectangular profile with constant section between stations|Extrude the rectangle with a constant draft angle',0,'A loft blends specified cross-sections at different stations. A constant-section sweep and straight drafted extrusion do not define the required circular end.')],
['U4',AQ('A constant circular cross-section must follow a specified noncircular curved centerline. Which feature directly uses that centerline?','Sweep the circle along the centerline|Revolve the circle around a fixed axis|Loft between circles at the two ends without a path',0,'A sweep follows the specified path. A revolve follows rotation about a fixed axis; endpoint profiles alone do not determine the required centerline.')],
['U5',AN('Volume 4000 mm³ and density 0.0027 g/mm³. Mass in grams?',10.8,'Mass = volume × density.')],
['U5',AQ('Three dimensions must remain W, W + 5 mm and 2W when a master width W changes. Which approach best preserves these relationships?','Define a named width parameter and use expressions for the three dimensions|Assign their current numerical values as independent driving dimensions|Apply an equal-size relation to all three dimensions',0,'One width parameter and expressions preserve both the offset and the ratio through edits.')],
['U6',AQ('An ideal pin hinge should let its link rotate about the pin axis, but prevent sliding along the pin. Which freedoms should remain?','Rotation about the pin axis only|Translation along the pin axis only|Rotation about and translation along the pin axis',0,'An ideal hinge retains one rotational degree of freedom; axial translation is constrained.')],
['U6',AQ('A plate drawing needs to specify four identical through-holes and their locations. Which annotation is complete without repeating the hole size?','A quantity and through-hole diameter callout plus sufficient center-location dimensions|A quantity and diameter callout plus the spacing between holes, without locating the pattern on the plate|A diameter callout on one hole and a note saying the other holes are identical, without location dimensions',0,'A single quantity/diameter callout defines size and count, while location dimensions establish the pattern relative to the part.')],
];
for(const [,q] of PLACEMENT)academyReorder(q);
function academyPlacement(){
 const total=PLACEMENT.length;
 return '<div class="academy"><div class="academy-pagehead"><h1>Find your starting point</h1><p>'+total+' questions across six units. This optional check recommends what to study; it does not count toward course completion or certification.</p></div><section class="academy-quiz placement-quiz"><form class="academy-form" data-form="placement" data-step="0" novalidate><div data-placement-flow><div class="placement-status"><span data-placement-position>Question 1 of '+total+'</span><span data-placement-answered aria-live="polite">0 answered</span></div><progress class="placement-progress" aria-label="Placement check position" max="'+total+'" value="1"></progress>'+PLACEMENT.map(([,q],i)=>'<div data-placement-step="'+i+'"'+(i?' hidden':'')+'>'+academyQuestion(q,i)+'</div>').join('')+'<p class="placement-hint">Not sure? Leave an answer blank and continue. Unanswered questions count toward review.</p><div class="placement-actions"><button type="button" data-placement-action="back" disabled>Back</button><button type="submit" class="primary" data-placement-next>Next question</button></div></div><div class="academy-result" aria-live="polite" tabindex="-1"></div></form></section></div>';
}
function placementAnswered(data){
 return PLACEMENT.filter(([,q],i)=>{const value=data['q'+i];return value!==undefined&&String(value).trim()!==''&&(q.kind==='number'?Number.isFinite(Number(value)):q.options.some((_,j)=>String(j)===String(value)))}).length;
}
function placementUpdateCount(form,data){
 form.querySelector('[data-placement-answered]').textContent=placementAnswered(data)+' answered';
}
function placementShowStep(form,index){
 const total=PLACEMENT.length;
 if(!Number.isInteger(index)||index<0||index>=total)return;
 form.dataset.step=String(index);
 const steps=Array.from(form.querySelectorAll('[data-placement-step]'));
 steps.forEach((step,i)=>{step.hidden=i!==index});
 form.querySelector('[data-placement-position]').textContent='Question '+(index+1)+' of '+total;
 form.querySelector('.placement-progress').value=index+1;
 form.querySelector('[data-placement-action="back"]').disabled=index===0;
 form.querySelector('[data-placement-next]').textContent=index===total-1?'See recommended starting point':'Next question';
 const question=steps[index].querySelector('fieldset');
 question.tabIndex=-1;
 question.focus();
}
function placementAdvance(form,data){
 const index=Number(form.dataset.step);
 placementUpdateCount(form,data);
 if(index<PLACEMENT.length-1){placementShowStep(form,index+1);return;}
 placementSubmit(form,data);
 form.querySelector('[data-placement-flow]').hidden=true;
 form.querySelector('.academy-result').focus();
}
function placementAction(form,action){
 if(action==='back'){placementShowStep(form,Number(form.dataset.step)-1);return;}
 if(action==='restart'){
  form.reset();
  form.querySelector('.academy-result').innerHTML='';
  form.querySelector('[data-placement-flow]').hidden=false;
  placementUpdateCount(form,{});
  placementShowStep(form,0);
 }
}
function placementSubmit(f,d){
 const groups=ACADEMY.map(u=>({u,total:0,correct:0}));
 const result=PLACEMENT.map(([id,q],i)=>{const ok=academyGrade(q,d,i),g=groups.find(g=>g.u.id===id);g.total++;g.correct+=Number(ok);return ok});
 const first=groups.find(g=>g.correct<g.total);
 f.querySelector('.academy-result').innerHTML='<h2>'+result.filter(Boolean).length+' / '+PLACEMENT.length+' correct</h2><p>'+ (first?'Recommended: start with '+esc(first.u.title)+'.':'Strong foundation on this short check. Explore the course and try its independent transfer questions.')+'</p>'+aLink('Start '+(first?first.u.title:'curriculum'),first?'unit:'+first.u.id:'learn','primary')+groups.map(g=>'<p>'+esc(g.u.title)+': '+g.correct+'/'+g.total+'</p>').join('')+'<h3>Explanations</h3>'+PLACEMENT.map(([,q],i)=>'<div class="academy-feedback '+(result[i]?'correct':'incorrect')+'"><strong>'+ (i+1)+'. '+(result[i]?'Correct':d['q'+i]===undefined||String(d['q'+i]).trim()===''?'Unanswered':'Review')+'</strong>'+(!result[i]?'<p>Expected: '+esc(academyExpected(q))+'</p>':'')+'<p>'+esc(q.why)+'</p></div>').join('')+'<button type="button" data-placement-action="restart">Retake placement check</button>';
}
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
