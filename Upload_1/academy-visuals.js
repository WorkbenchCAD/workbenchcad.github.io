'use strict';
// Conceptual diagrams, not fabrication drawings or a CAD kernel.
const AD={
continuity:['Tangent angle difference (degrees)',0,40,25],bend:['Inner bend radius (mm)',1,8,3],mesh:['Approximation facets',4,32,12],fit:['Maximum shaft offset (µm)',-40,80,30],
space:['Width (mm)',20,90,50],drawing:['Hole diameter (mm)',6,26,14],sketch:['Endpoint gap (mm)',0,12,6],constraint:['Circle diameter (mm)',10,50,30],intent:['Plate width (mm)',40,100,70],offset:['Inward offset (mm)',1,10,4],extrude:['Extrude depth (mm)',5,45,20],cut:['Cut depth (mm)',0,30,15],revolve:['Radius (mm)',8,26,18],groove:['Groove depth (mm)',1,10,5],fillet:['Radius (mm)',0,22,8],chamfer:['Setback (mm)',0,22,8],pattern:['Hole count',2,8,5],plane:['Offset (mm)',0,40,20],axis:['Diameter (mm)',10,40,24],loft:['Upper profile diameter (mm)',12,48,26],sweep:['Profile diameter (mm)',6,40,16],shell:['Wall thickness (mm)',1,12,4],draft:['Draft angle (degrees)',0,15,5],hole:['Seat diameter (mm)',12,36,24],measure:['Center spacing (mm)',20,60,40],mass:['Density (g/cm³)',1,10,3],centroid:['Right mass (g)',1,9,3],equation:['Overall length (mm)',30,100,65],variable:['Wall parameter (mm)',1,12,4],config:['Variant',1,3,2],tree:['Parent pocket enabled',0,1,1],direct:['Face offset (mm)',0,25,10],mate:['Slide position (mm)',0,50,20],interference:['Pin diameter (mm)',12,28,18]};
function academyDemo(type,v){
 const [label,min,max,initial]=AD[type]||AD.space;v=Math.min(max,Math.max(min,Number.isFinite(+v)?+v:initial));
 let s='',message='';const rect=(x,y,w,h,fill='solid',extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" class="ad-'+fill+'" '+extra+'/>';
 const line=(x,y,a,b,cls='edge')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" class="ad-'+cls+'"/>';
 const circ=(x,y,r,fill='solid')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="ad-'+fill+'"/>';
 const ell=(x,y,rx,ry,fill='solid')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" class="ad-'+fill+'"/>';
 const path=(d,fill='solid')=>'<path d="'+d+'" class="ad-'+fill+'"/>';
 const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+esc(t)+'</text>';
 const dim=(x,y,a,b,t)=>line(x,y,a,b,'dim')+circ(x,y,2,'dot')+circ(a,b,2,'dot')+txt((x+a)/2,(y+b)/2-9,t);
 const axis=(x,y,a,b)=>line(x,y,a,b,'axis');
 const box=(x,y,w,h,d)=>rect(x,y,w,h)+path('M '+x+' '+y+' l '+d+' '+(-d*.65)+' h '+w+' l '+(-d)+' '+(d*.65)+' Z','top')+path('M '+(x+w)+' '+y+' l '+d+' '+(-d*.65)+' v '+h+' l '+(-d)+' '+(d*.65)+' Z','side');
 const points=(x,y,w,h)=>circ(x,y,3,'dot')+circ(x+w,y,3,'dot')+circ(x,y+h,3,'dot')+circ(x+w,y+h,3,'dot');
 switch(type){
 case 'continuity':{let end=105-50*Math.tan(v*Math.PI/180);s=path('M 45 150 Q 105 105 170 105','outline')+path('M 170 105 Q 220 '+end+' 295 70','outline')+circ(170,105,4,'dot')+line(120,105,220,105,'axis')+txt(170,185,v===0?'Matching tangents':'Tangent directions differ');message=v===0?'Joined curves have matching tangent direction in this schematic.':'Endpoints meet, but differing tangent directions can create a kink.';break;}
 case 'bend':{let r=22+v*7;s=path('M 45 160 H '+(245-r)+' Q 245 160 245 '+(160-r)+' V 38','outline')+path('M 45 150 H '+(235-r)+' Q 235 150 235 '+(150-r)+' V 38','outline')+txt(96,190,'90° bend');message='At 1 mm thickness and K=0.4, neutral-axis bend allowance is '+(Math.PI/2*(v+.4)).toFixed(2)+' mm.';break;}
 case 'mesh':{let pts=Array.from({length:v},(_,i)=>{let a=2*Math.PI*i/v;return (170+77*Math.cos(a))+','+(105+77*Math.sin(a))});s=circ(170,105,77,'none')+'<polygon points="'+pts.join(' ')+'" class="ad-solid"/>'+txt(170,200,v+' circumference facets');message='More facets approximate the circular boundary more closely; they still do not recover a native parametric circle.';break;}
 case 'fit':{const c=.05-v/1000;s=rect(55,75,230,64,'void')+rect(55,80,230,54+v*.1,'solid')+axis(35,107,305,107)+txt(170,186,'Clearance '+c.toFixed(3)+' mm');message='If hole minimum is 10.050 mm and shaft maximum is '+(10+v/1000).toFixed(3)+' mm, worst-case diametral clearance is '+c.toFixed(3)+' mm. '+(c<0?'Interference is possible.':'Nonnegative size clearance; geometric tolerances still matter.');break;}

 case 'space':s=box(82,82,v*2,75,38)+dim(82,180,82+v*2,180,v+' mm')+line(50,154,98,154)+line(50,154,50,110)+line(50,154,26,173)+txt(105,159,'X')+txt(50,103,'Z')+txt(17,183,'Y');message='Changing X width leaves the illustrated height and depth unchanged.';break;
 case 'drawing':s=rect(35,35,125,72)+circ(98,71,v/2,'void')+axis(25,71,170,71)+axis(98,25,98,117)+txt(98,21,'TOP')+rect(35,137,125,35)+line(98-v/2,137,98-v/2,172,'hidden')+line(98+v/2,137,98+v/2,172,'hidden')+axis(98,126,98,181)+txt(98,192,'FRONT')+rect(214,137,72,35)+line(250-v/2,137,250-v/2,172,'hidden')+line(250+v/2,137,250+v/2,172,'hidden')+axis(250,126,250,181)+txt(251,192,'RIGHT')+dim(98-v/2,71,98+v/2,71,'Ø'+v);message='Top shows the circle; other views show hidden hole boundaries. Third-angle arrangement: top above front, right side to its right. Short dashes denote hidden edges; longer alternating dashes denote centerlines. This is an educational schematic, not a complete production drawing.';break;
 case 'sketch':s=path('M 74 '+(55+v*3)+' V 145 H 236 V 55 H 74','outline')+points(74,55,162,90)+circ(74,55+v*3,4,'removed')+axis(155,30,155,170)+txt(155,180,v===0?'A closed region':'Endpoint gap: '+v+' mm');message=v===0?'The endpoints are now connected.':'The contour is open; a conventional solid profile is not enclosed.';break;
 case 'constraint':s=axis(25,111,315,111)+axis(170,24,170,188)+circ(170,111,v*1.3)+circ(170,111,4,'dot')+dim(170-v*1.3,111,170+v*1.3,111,'Ø'+v)+txt(170,202,'Center fixed at origin');message='A coincident center and a diameter driver define the ordinary planar circle freedoms.';break;
 case 'intent':{let w=v*2.65,x=170-w/2;s=rect(x,67,w,83)+axis(170,43,170,169)+circ(x+21,108,9,'void')+circ(x+w-21,108,9,'void')+dim(x,174,x+w,174,v+' mm')+txt(170,53,'Symmetric edge offsets');message='Both centers remain 8 mm from their respective edges; spacing = '+(v-16)+' mm.';break;}
 case 'offset':s=rect(65,45,210,126,'none')+rect(65+v*4,45+v*4,210-v*8,126-v*8,'solid')+txt(170,110,'Inner contour')+dim(65,185,65+v*4,185,v+' mm');message='Inward offset reduces each side dimension by twice the offset.';break;
 case 'extrude':s=box(58,95,155,55,v*1.8)+dim(220,158,220+v*1.8,158-v*1.17,v+' mm')+txt(136,128,'30 × 20 profile');message='A 30 × 20 mm profile with this depth has volume '+(600*v)+' mm³.';break;
 case 'cut':s=rect(70,52,200,120)+rect(125,52,90,v*4,'removed')+axis(170,26,170,190)+dim(230,52,230,52+v*4,v+' mm')+txt(170,201,'Section through pocket');message='A 30 mm thick section leaves '+(30-v)+' mm of floor at this depth.';break;
 case 'revolve':s=axis(70,31,70,184)+rect(70,62,v*3,95)+txt(113,52,'Section')+ell(248,64,v*2.2,15,'top')+rect(248-v*2.2,64,v*4.4,90)+ell(248,154,v*2.2,15)+ell(248,64,v*2.2,15,'top')+axis(248,32,248,185)+txt(248,198,'360° result');message='Rotating the radial rectangle produces a cylinder of diameter '+(2*v)+' mm.';break;
 case 'groove':s=path('M 55 45 H 142 V '+(45+v*3)+' H 198 V 45 H 285 V 165 H 198 V '+(165-v*3)+' H 142 V 165 H 55 Z')+axis(35,105,305,105)+rect(142,45,56,v*3,'removed')+rect(142,165-v*3,56,v*3,'removed')+txt(170,196,'Axial section • removed region red');message='On a Ø40 shaft, groove depth '+v+' mm leaves a root diameter of '+(40-2*v)+' mm.';break;
 case 'fillet':case 'chamfer':{let r=v*3;s=path('M 62 158 V 48 H '+(265-r)+(type==='fillet'?' Q 265 48 265 '+(48+r):' L 265 '+(48+r))+' V 158 Z')+path('M '+(265-r)+' 48 H 265 V '+(48+r),'dashed')+txt(170,188,(type==='fillet'?'Radius R':'Setback ')+v+' mm');message=type==='fillet'?'A fillet replaces the corner with a curved transition.':'An equal-distance chamfer replaces the corner with a flat bevel.';break;}
 case 'pattern':{let w=220;s=rect(60,70,w,70)+axis(46,105,294,105);for(let i=0;i<v;i++)s+=circ(80+i*180/(v-1),105,7,'void');s+=dim(80,165,260,165,'60 mm center span')+txt(170,51,v+' identical holes');message='With a fixed 60 mm center span and '+v+' holes, pitch = '+(60/(v-1)).toFixed(2)+' mm.';break;}
 case 'plane':s=path('M 53 156 L 225 156 L 285 125 L 113 125 Z','top')+path('M 53 '+(156-v*2)+' L 225 '+(156-v*2)+' L 285 '+(125-v*2)+' L 113 '+(125-v*2)+' Z','reference')+axis(170,181,170,25)+dim(295,125,295,125-v*2,v+' mm');message='The offset datum is parallel to the base and adds no material.';break;
 case 'axis':s=rect(75,70,190,v*2)+ell(75,70+v,v/3,v)+ell(265,70+v,v/3,v,'top')+axis(25,70+v,315,70+v)+txt(170,45,'Shared center axis');message='Changing the cylinder diameter does not move its center axis in this model.';break;
 case 'loft':{let r=v*1.6;s=path('M 75 151 C 80 101 '+(195-r)+' 74 '+(195-r)+' 48 L '+(195+r)+' 48 C '+(195+r)+' 93 250 118 265 151 Z','solid')+ell(170,151,95,21)+ell(195,48,r,15,'top')+axis(170,151,195,48)+txt(195,21,'Ø'+v+' upper profile');message='The upper profile changes while the lower profile stays fixed; the shape transitions between stations.';break;}
 case 'sweep':s= '<path d="M 65 155 H 150 Q 250 155 250 55" fill="none" stroke="#79b3d4" stroke-width="'+v*1.5+'" stroke-linecap="round"/>'+path('M 65 155 H 150 Q 250 155 250 55','dashed')+ell(65,155,6,v*.75,'top')+txt(170,197,'Path + circular profile');message='A larger profile produces a thicker sweep; tight turns can limit feasible section size.';break;
 case 'shell':case 'variable':s=path('M 65 47 V 170 H 275 V 47 H '+(275-v*3)+' V '+(170-v*3)+' H '+(65+v*3)+' V 47 Z')+dim(65,32,65+v*3,32,v+' mm')+txt(170,101,'Open cavity')+txt(170,198,'Outer width = 70 mm');message='Inside width = 70 − 2 × '+v+' = '+(70-2*v)+' mm.';break;
 case 'draft':s=path('M 86 166 H 254 L '+(254-v*2)+' 48 H '+(86+v*2)+' Z')+line(86,166,86,48,'axis')+line(254,166,254,48,'axis')+txt(170,34,v+'° taper')+txt(170,197,'Fixed base perimeter');message='The base stays fixed while the side-wall angle changes; the drawing exaggerates the taper.';break;
 case 'hole':s=rect(68,45,204,125)+path('M '+(170-v*2)+' 45 V 89 H 150 V 170 H 190 V 89 H '+(170+v*2)+' V 45 Z','void')+axis(170,25,170,190)+txt(170,202,'Counterbore section');message='Seat diameter changes independently of the smaller through bore.';break;
 case 'measure':s=rect(38,58,264,88)+circ(170-v*1.8,102,16,'void')+circ(170+v*1.8,102,16,'void')+dim(170-v*1.8,165,170+v*1.8,165,v+' mm')+axis(38,102,302,102);message='For two Ø8 mm holes, edge clearance = '+(v-8)+' mm.';break;
 case 'mass':s=box(43,70,100,80,25)+txt(105,173,'10 cm³')+rect(205,168-v*12,70,v*12,'solid')+line(190,168,290,168)+txt(240,156-v*12,(v*10)+' g');message='At '+v+' g/cm³, 10 cm³ has a mass of '+(10*v)+' g.';break;
 case 'centroid':{let x=70+200*v/(3+v);s=line(70,122,270,122)+circ(70,105,18,'solid')+circ(270,105,Math.sqrt(v)*10,'solid')+circ(x,122,6,'dot')+txt(70,65,'3 g')+txt(270,65,v+' g')+txt(x,150,'COM')+dim(70,180,270,180,'40 mm');message='Center X = '+(40*v/(3+v)).toFixed(2)+' mm from the left mass.';break;}
 case 'equation':{let w=v*2.4,x=170-w/2;s=rect(x,63,w,90)+rect(x+24,92,w-48,32,'void')+dim(x,174,x+w,174,v+' mm');message='Slot length = '+v+' − 2 × 10 = '+(v-20)+' mm.';break;}
 case 'config':{let w=110+v*40;s=rect(170-w/2,68,w,80);for(let i=0;i<v*2;i++)s+=circ(170-w/2+25+i*(w-50)/(v*2-1),108,6,'void');s+=txt(170,185,['','Small','Medium','Large'][v]+' • '+(2*v)+' holes');message='Each illustration is a distinct variant with controlled width and hole count.';break;}
 case 'tree':s=rect(95,26,150,35)+txt(170,48,'Base')+line(170,61,170,86)+rect(95,86,150,35,v?'solid':'removed')+txt(170,108,v?'Pocket':'Pocket suppressed')+line(170,121,170,146)+rect(95,146,150,35,v?'solid':'removed')+txt(170,169,v?'Pocket-edge fillet':'Reference missing');message=v?'The child fillet has its referenced edge.':'Suppressing the pocket removes the edge that the dependent fillet requires.';break;
 case 'direct':s=rect(75,65,140,95,'none')+rect(75,65,140+v*3,95)+line(215,65,215,160,'axis')+dim(215,181,215+v*3,181,v+' mm');message='A moved face changes the envelope without editing an original sketch.';break;
 case 'mate':s=rect(40,108,260,35,'side')+rect(45+v*3,76,95,65,'solid')+axis(30,125,310,125)+dim(45,166,45+v*3,166,v+' mm');message='The illustrated slider preserves only travel along the rail direction.';break;
 case 'interference':s=circ(170,109,60,'solid')+circ(170,109,50,'void')+circ(170,109,v*2.5,v>20?'removed':'top')+axis(85,109,255,109)+txt(170,194,'Bore Ø20 • pin Ø'+v);message=v>20?'Interference: '+(v-20)+' mm diametral overlap.':v===20?'Nominal zero clearance.':'Diametral clearance = '+(20-v)+' mm.';break;
 }
 return {svg:'<svg class="ad-svg" viewBox="0 0 340 215" role="img" aria-label="'+esc(label+' concept illustration')+'">'+s+'</svg>',message};
}
function academyDemoPanel(type){let [label,min,max,value]=AD[type],d=academyDemo(type,value);Object.assign(wbOrbitAngles,{yaw:35,pitch:25});return '<section class="academy-demo"><h2>Explore the relationship</h2><div id="academy-demo">'+d.svg+'</div><label for="academy-slider">'+esc(label)+': <output id="academy-value">'+value+'</output></label><input id="academy-slider" type="range" data-academy-demo="'+type+'" min="'+min+'" max="'+max+'" value="'+value+'" step="1"><p id="academy-explanation" aria-live="polite">'+esc(d.message)+'</p><small>Concept illustration; not a CAD model or dimensioned production drawing.</small>'+wbOrbitPanel(type,value)+'</section>'}
function academyInput(input){let d=academyDemo(input.dataset.academyDemo,input.value);$('#academy-demo').innerHTML=d.svg;$('#academy-value').textContent=input.value;$('#academy-explanation').textContent=d.message;if(WB_ORBIT.includes(input.dataset.academyDemo))wbOrbitUpdate()}

// Orthographic view of simple analytic solids; rotation is camera-only.
// No fabricated meshes or changed project dimensions.
const WB_ORBIT=['space','extrude','revolve','mass'];
const wbOrbitAngles={yaw:35,pitch:25};
function wbOrbitGeometry(type,v){
 if(type==='revolve'){
  const n=48,r=v,h=30,vertices=[];
  for(const z of [-h/2,h/2])for(let i=0;i<n;i++){let a=2*Math.PI*i/n;vertices.push([r*Math.cos(a),r*Math.sin(a),z])}
  return {vertices,faces:[Array.from({length:n},(_,i)=>n-1-i),Array.from({length:n},(_,i)=>n+i),...Array.from({length:n},(_,i)=>[i,(i+1)%n,(i+1)%n+n,i+n])],label:'Cylinder · Ø'+2*v+' mm · 30 mm long'};
 }
 const dims=type==='extrude'?[30,20,v]:type==='mass'?[20,20,25]:[v,30,40], [x,y,z]=dims.map(d=>d/2);
 return {vertices:[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],faces:[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],label:dims.join(' × ')+' mm'};
}
function wbOrbitSVG(type,v,yaw,pitch){
 const g=wbOrbitGeometry(type,v),a=((yaw%360+360)%360)*Math.PI/180,b=((pitch%360+360)%360)*Math.PI/180;
 const rot=([x,y,z])=>{let X=x*Math.cos(a)-y*Math.sin(a),Y=x*Math.sin(a)+y*Math.cos(a);return [X,Y*Math.sin(b)+z*Math.cos(b),Y*Math.cos(b)-z*Math.sin(b)]};
 const points=g.vertices.map(rot),scale=150/(2*Math.max(...g.vertices.map(p=>Math.hypot(...p))));
 const faces=g.faces.map(face=>{const [p,q,r]=face.map(i=>g.vertices[i]),u=q.map((v,i)=>v-p[i]),w=r.map((v,i)=>v-p[i]),cross=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],n=rot(cross.map(v=>v/Math.hypot(...cross)));return {face,n,z:face.reduce((sum,i)=>sum+points[i][2],0)/face.length}}).filter(f=>f.n[2]>1e-7).sort((a,b)=>a.z-b.z);
 const polygons=faces.map(({face,n})=>{const light=Math.max(0,Math.min(1,.45*n[0]+.55*n[1]+.70*n[2])),fill=[110+100*light,159+70*light,174+65*light].map(Math.round).join(',');return '<polygon points="'+face.map(j=>[170+points[j][0]*scale,94-points[j][1]*scale].map(v=>v.toFixed(2)).join(',')).join(' ')+'" fill="rgb('+fill+')" class="wb-orbit-face"/>'}).join('');
 const axes=[[1,0,0],[0,1,0],[0,0,1]].map((p,i)=>{let [x,y]=rot(p);return '<line x1="40" y1="173" x2="'+(40+x*22).toFixed(2)+'" y2="'+(173-y*22).toFixed(2)+'" class="ad-edge"/><text x="'+(40+x*30).toFixed(2)+'" y="'+(173-y*30).toFixed(2)+'" text-anchor="middle">'+['X','Y','Z'][i]+'</text>'}).join('');
 return '<svg viewBox="0 0 340 220" class="ad-svg wb-orbit-svg" role="img" aria-label="'+esc(g.label+' orthographic solid view')+'">'+polygons+axes+'<text x="170" y="210" text-anchor="middle">'+esc(g.label)+'</text></svg>';
}
function wbOrbitPanel(type,v){return WB_ORBIT.includes(type)?'<details class="wb-orbit"><summary>Rotate the solid</summary><div id="wb-orbit-view">'+wbOrbitSVG(type,v,35,25)+'</div><div class="wb-orbit-controls" aria-label="Rotate model view"><button type="button" data-orbit="left" aria-label="Rotate left">←</button><button type="button" data-orbit="right" aria-label="Rotate right">→</button><button type="button" data-orbit="up" aria-label="Rotate up">↑</button><button type="button" data-orbit="down" aria-label="Rotate down">↓</button><button type="button" data-orbit="reset">Reset view</button></div><p class="small">Orthographic view; drag the solid or repeat the arrows to rotate through 360° in either axis. Cylinder surface is a faceted visual approximation.</p></details>':''}
function wbOrbitUpdate(action){const slider=$('#academy-slider'),view=$('#wb-orbit-view');if(!slider||!view||!WB_ORBIT.includes(slider.dataset.academyDemo))return;
 if(typeof action==='object'&&Number.isFinite(action?.yaw)&&Number.isFinite(action?.pitch)){wbOrbitAngles.yaw=((wbOrbitAngles.yaw+action.yaw)%360+360)%360;wbOrbitAngles.pitch=((wbOrbitAngles.pitch+action.pitch)%360+360)%360}
 else if(action==='reset')Object.assign(wbOrbitAngles,{yaw:35,pitch:25});
 else if(action==='left'||action==='right')wbOrbitAngles.yaw=(wbOrbitAngles.yaw+(action==='left'?-15:15)+360)%360;
 else if(action==='up'||action==='down')wbOrbitAngles.pitch=(wbOrbitAngles.pitch+(action==='up'?15:-15)+360)%360;
 view.innerHTML=wbOrbitSVG(slider.dataset.academyDemo,+slider.value,wbOrbitAngles.yaw,wbOrbitAngles.pitch);
}

let wbDrag=null;
function wbOrbitPointerDown(e){const view=e.target.closest?.('#wb-orbit-view');if(!view||e.button!==0)return;wbDrag={id:e.pointerId,x:e.clientX,y:e.clientY,view};view.setPointerCapture?.(e.pointerId);e.preventDefault()}
function wbOrbitPointerMove(e){if(!wbDrag||e.pointerId!==wbDrag.id)return;const dx=e.clientX-wbDrag.x,dy=e.clientY-wbDrag.y;wbDrag.x=e.clientX;wbDrag.y=e.clientY;wbOrbitUpdate({yaw:dx*.7,pitch:dy*.7})}
function wbOrbitPointerEnd(e){if(wbDrag&&e.pointerId===wbDrag.id){wbDrag=null}}
