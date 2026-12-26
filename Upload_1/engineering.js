/* Geometry-derived orthographic model definitions; nominal educational dimensions. */
const engineeringNum=n=>String(Number(Number(n).toFixed(4)));
const engineeringEq=(a,b)=>Math.abs(a-b)<1e-6;
function engineeringGroups(e){
 const groups=[];
 for(let i=0;i<e.shapes.length;i++){
  const s=e.shapes[i];
  const key=s.kind==='circle'?[s.kind,s.op,s.r,s.z,s.t].join('|'):'shape:'+i;
  let g=groups.find(g=>g.key===key);
  if(!g){g={key,shape:s,indices:[],centers:[]};groups.push(g);}
  g.indices.push(i);
  if(s.kind==='circle')g.centers.push([s.x,s.y]);
 }
 return groups;
}
function engineeringGrid(centers){
 const xs=[...new Set(centers.map(p=>p[0]))].sort((a,b)=>a-b),ys=[...new Set(centers.map(p=>p[1]))].sort((a,b)=>a-b);
 const pitch=a=>a.length<2?0:a[1]-a[0];
 if(xs.length*ys.length!==centers.length||!xs.every(x=>ys.every(y=>centers.some(p=>p[0]===x&&p[1]===y)))||![xs,ys].every(a=>a.slice(1).every((v,i)=>engineeringEq(v-a[i],pitch(a)))))return null;
 return {xs,ys,px:pitch(xs),py:pitch(ys)};
}
function engineeringCircularPattern(centers){
 if(centers.length<3)return null;
 const x=centers.reduce((a,p)=>a+p[0],0)/centers.length,y=centers.reduce((a,p)=>a+p[1],0)/centers.length;
 const r=Math.hypot(centers[0][0]-x,centers[0][1]-y);
 if(r<1e-6||!centers.every(p=>engineeringEq(Math.hypot(p[0]-x,p[1]-y),r)))return null;
 const angles=centers.map(p=>(Math.atan2(p[1]-y,p[0]-x)*180/Math.PI+360)%360).sort((a,b)=>a-b),step=360/centers.length;
 if(!angles.every((a,i)=>engineeringEq((angles[(i+1)%angles.length]-a+360)%360,step)))return null;
 return {x,y,r,seed:angles[0],step};
}
function engineeringDefinition(e){
 const b=window.ENGINEERING_VIEWS[e.id][0],g=engineeringGroups(e),f=e.shapes[0],n=engineeringNum;
 const baseDims=f.kind==='rect'&&f.op==='+'&&engineeringEq(f.x,b[0])&&engineeringEq(f.x+f.w,b[1])&&engineeringEq(f.y,b[2])&&engineeringEq(f.y+f.h,b[3])&&engineeringEq(f.z,b[4]);
 const rail=e.title.startsWith('Linked modular rail'),rows=[];
 for(const [k,group] of g.entries()){
  const s=group.shape,count=group.indices.length,prefix='F'+(k+1),op=s.op==='+'?'ADD':'CUT';
  let description=[],position=[],height=[];
  if(s.kind==='circle'){
   description=[(count>1?count+'X ':'')+'Ø'+n(2*s.r)+' '+op];
   const grid=engineeringGrid(group.centers);
   if(grid&&count>1){position=['Pattern: '+grid.xs.length+' columns × '+grid.ys.length+' rows','First center: ('+n(grid.xs[0])+', '+n(grid.ys[0])+')'];if(grid.xs.length>1)position.push('X pitch '+n(grid.px));if(grid.ys.length>1)position.push('Y pitch '+n(grid.py));}
   else if(engineeringCircularPattern(group.centers)){const p=engineeringCircularPattern(group.centers),parent=g.slice(0,k).findIndex(pr=>pr.shape.kind==='circle'&&pr.centers.length===1&&engineeringEq(pr.centers[0][0],p.x)&&engineeringEq(pr.centers[0][1],p.y));position=['Ø'+n(2*p.r)+' PCD · equally spaced '+n(p.step)+'°',parent<0?'Pattern center ('+n(p.x)+', '+n(p.y)+')':'Pattern centered on F'+(parent+1),'First hole: '+n(p.seed)+'° from +X'];}
   else {const previous=g.slice(0,k).findIndex(pr=>pr.shape.kind==='circle'&&pr.centers.length===group.centers.length&&group.centers.every(p=>pr.centers.some(q=>engineeringEq(p[0],q[0])&&engineeringEq(p[1],q[1]))));position=previous>=0?['Concentric / same centers as F'+(previous+1)]:group.centers.map(p=>'Center ('+p.map(n).join(', ')+')');}
   const matching=g.slice(0,k).findIndex(pr=>engineeringEq(pr.shape.z,s.z)&&engineeringEq(pr.shape.t,s.t)&&pr.shape.op==='+');
   height=rail&&s.op==='-'?['THRU BASE']:matching>=0&&s.op==='-'?['Cut through F'+(matching+1)+' thickness']:['Z '+n(s.z)+' to '+n(s.z+s.t)];
  }else if(s.kind==='polygon'){
   description=[op+' polygon'];
   position=s.points.map((p,i)=>'P'+(i+1)+' ('+p.map(n).join(', ')+')');height=['Z '+n(s.z)+' to '+n(s.z+s.t)];
  }else if(baseDims&&k===0){
   description=['ADD base · dimensions on views'];position=['Lower-left ('+n(s.x)+', '+n(s.y)+')'];height=['Bottom Z '+n(s.z)];
  }else if(rail&&k===1){
   description=['ADD centered rail · full base length'];position=['Centered in Y; ends flush'];height=['Width and rise on right view'];
  }else{
   description=[op+' '+n(s.w)+' × '+n(s.h)+(s.kind==='round'?' · 4X R'+n(s.r):'')];
   position=['Lower-left ('+n(s.x)+', '+n(s.y)+')'];height=['Z '+n(s.z)+' to '+n(s.z+s.t)];
  }
  rows.push({prefix,description,position,height,indices:group.indices});
 }
 return {rows,baseDims,rail};
}
function engineeringSheet(e){
 const data=window.ENGINEERING_VIEWS[e.id];if(!data)throw Error('Missing engineering geometry '+e.id);
 const [b,views,section]=data,def=engineeringDefinition(e),n=engineeringNum,[xmin,xmax,ymin,ymax,zmin,zmax]=b;
 // Common linear scale in all projected views. Third-angle arrangement.
 const s=Math.min(258/(xmax-xmin),218/(ymax-ymin),184/(zmax-zmin),5.0);
 const tx=205-(xmin+xmax)/2*s,ty=223+(ymin+ymax)/2*s,tz=510+(zmin+zmax)/2*s,rx=532-(ymin+ymax)/2*s,sx=532-(xmin+xmax)/2*s,sz=224+(zmin+zmax)/2*s;
 const X=v=>tx+s*v,Y=v=>ty-s*v,Z=v=>tz-s*v;
 const uid='d'+e.id.replace(/[^a-zA-Z0-9]/g,'');
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const p=(v)=>Number(v.toFixed(3));
 let out=[];
 const text=(x,y,str,attrs='')=>out.push('<text x="'+p(x)+'" y="'+p(y)+'" '+attrs+'>'+esc(str)+'</text>');
 const line=(x,y,x2,y2,attrs='')=>out.push('<line x1="'+p(x)+'" y1="'+p(y)+'" x2="'+p(x2)+'" y2="'+p(y2)+'" stroke="#182a38" '+(attrs.includes('stroke-width=')?'':'stroke-width=".9" ')+attrs+'/>');
 const dim='marker-start="url(#'+uid+'a)" marker-end="url(#'+uid+'a)"',label='font-size="13" text-anchor="middle" paint-order="stroke" stroke="white" stroke-width="4"';
 const hdim=(a,b,y,y2,txt)=>{line(a,y,a,y2+4);line(b,y,b,y2+4);line(a,y2,b,y2,dim);text((a+b)/2,y2-5,txt,label);};
 const vdim=(a,b,x,x2,txt)=>{line(x,a,x2-4,a);line(x,b,x2-4,b);line(x2,a,x2,b,dim);text(x2-7,(a+b)/2+4,txt,'font-size="13" text-anchor="end" paint-order="stroke" stroke="white" stroke-width="4"');};
 out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 770" role="img" aria-label="'+esc(e.title)+' engineering definition, top front right and '+(section?'removed section':'orthographic projections')+'"><title>'+esc(e.title)+' | '+e.id+'</title><desc>Geometry-derived orthographic views; visible and hidden edges; nominal dimensions and compact feature definition. Units mm, third-angle arrangement.</desc><rect width="1160" height="770" fill="white"/><rect x="10" y="10" width="1140" height="750" fill="none" stroke="#182a38" stroke-width="1.5"/><defs><marker id="'+uid+'a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto-start-reverse"><path d="M0 0L7 3L0 6Z" fill="#182a38"/></marker><pattern id="'+uid+'h" width="'+(5/s)+'" height="'+(5/s)+'" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V'+(5/s)+'" stroke="#647480" stroke-width="'+(.55/s)+'"/></pattern></defs><g font-family="Arial,sans-serif" font-size="14" fill="#182a38">');
 text(26,40,'WORKBENCH CAD  /  PART DEFINITION','font-size="19" font-weight="bold"');text(1136,40,'NOMINAL EDUCATIONAL GEOMETRY','text-anchor="end" font-size="12"');line(10,55,1150,55);
 const labels=['TOP (+Z) · XY','FRONT (−Y) · XZ','RIGHT (+X) · YZ'];
 const trans=[[tx,ty],[tx,tz],[rx,tz]];
 for(let i=0;i<3;i++){
  const [x,y]=trans[i];out.push('<g transform="translate('+p(x)+' '+p(y)+') scale('+s+' '+(-s)+')" fill="none" stroke="#182a38"><path d="'+views[i][1]+'" stroke-width="'+(.8/s)+'" stroke-dasharray="'+(4/s)+' '+(3/s)+'"/><path d="'+views[i][0]+'" stroke-width="'+(1.65/s)+'" stroke-linejoin="round"/></g>');
  text(i===2?532:205,i===0?78:387,labels[i],'font-weight="bold" text-anchor="middle" font-size="13"');
 }
 // Coordinate frame is explicit; datum values in the feature definition.
 if(def.baseDims){
  const f=e.shapes[0];
  hdim(X(xmin),X(xmax),Y(ymin),Y(ymin)+25,n(f.w));
  vdim(Y(ymax),Y(ymin),X(xmin),X(xmin)-19,n(f.h));
  vdim(Z(f.z+f.t),Z(f.z),X(xmin),X(xmin)-19,n(f.t));
 }
 // A single cutting plane locator on the top view. The removed section is literal material intersection.
 if(section){const yy=Y(section[0]);line(X(xmin)-10,yy,X(xmax)+10,yy,'stroke-dasharray="10 3 2 3" stroke-width="1.4"');line(X(xmin)-10,yy+17,X(xmin)-10,yy,'marker-end="url(#'+uid+'a)"');line(X(xmax)+10,yy+17,X(xmax)+10,yy,'marker-end="url(#'+uid+'a)"');text(X(xmin)-13,yy+30,'A','font-size="11" text-anchor="middle"');text(X(xmax)+13,yy+30,'A','font-size="11" text-anchor="middle"');
  text(532,78,'REMOVED SECTION A–A','font-weight="bold" text-anchor="middle" font-size="13"');out.push('<g transform="translate('+p(sx)+' '+p(sz)+') scale('+s+' '+(-s)+')">');for(const path of section[1])out.push('<path d="'+path+'" fill="url(#'+uid+'h)" fill-rule="evenodd" stroke="#182a38" stroke-width="'+(1.65/s)+'"/>');out.push('</g>');
 }
 // One center mark per circular feature; one diameter specification per group.
 const marks=new Set();
 for(const g of engineeringGroups(e))if(g.shape.kind==='circle')for(const [x,y] of g.centers){const k=x+','+y;if(marks.has(k))continue;marks.add(k);line(X(x)-5,Y(y),X(x)+5,Y(y),'stroke-dasharray="6 2"');line(X(x),Y(y)-5,X(x),Y(y)+5,'stroke-dasharray="6 2"');}
 if(def.rail){const hole=e.shapes.find(x=>x.kind==='circle'),g=engineeringGroups(e).find(x=>x.shape.kind==='circle'),f=e.shapes[0];const topHole=g.centers.reduce((a,b)=>b[1]>a[1]?b:a,g.centers[0]);const cx=X(topHole[0]),cy=Y(topHole[1]),endx=cx+hole.r*s*.707,endy=cy-hole.r*s*.707;const lx=157,ly=108;line(lx-5,ly+2,endx,endy,'marker-end="url(#'+uid+'a)"');text(lx,ly,g.indices.length+'X Ø'+n(2*hole.r)+' THRU BASE','font-size="13" paint-order="stroke" stroke="white" stroke-width="4"');const rib=e.shapes[1],R=v=>rx+s*v;hdim(R(rib.y),R(rib.y+rib.h),Z(rib.z+rib.t),Z(rib.z+rib.t)-27,n(rib.h));vdim(Z(rib.z+rib.t),Z(rib.z),R(rib.y),R(ymin)-17,n(rib.t));}
 line(695,55,695,676);text(713,81,'DIMENSION DEFINITION','font-weight="bold" font-size="16"');text(713,101,'XY ordinates from origin (0,0); Z from datum plane.','font-size="12"');
 let y=126;
 for(const row of def.rows){
  const hole=def.rail&&row.indices.length>1;
  text(713,y,row.prefix+'  '+(hole?'HOLE PATTERN · see callout':row.description[0]),'font-weight="bold" font-size="13"');y+=18;
  for(const entry of [...row.description.slice(1),...row.position,...(hole?[]:row.height)]){text(729,y,entry,'font-size="12"');y+=15;}
  y+=9;
 }
 if(y>665)throw Error('Definition exceeds sheet '+e.id+' '+y);
 // Bottom title block, no manufacturing tolerance claims.
 line(10,676,1150,676);line(695,676,695,760);line(928,676,928,760);line(695,718,1150,718);
 text(26,698,'PART / MODEL ID','font-size="11"');text(26,726,e.title,'font-size="19" font-weight="bold"');text(26,747,'Visible edges solid · hidden edges dashed · hatched = material at cutting plane','font-size="11"');
 text(710,694,'DRAWING NO. / REV','font-size="11"');text(710,711,e.id+' / B','font-weight="bold" font-size="14"');text(943,694,'UNITS / SCALE','font-size="11"');text(943,711,'mm / NTS','font-weight="bold" font-size="14"');text(710,735,'PROJECTION','font-size="11"');text(710,751,'Third-angle arrangement','font-size="13"');text(943,735,'MATERIAL','font-size="11"');text(943,751,e.material,'font-size="11"');out.push('</g></svg>');
 return out.join('');
}
function engineeringTable(e){
 const def=engineeringDefinition(e);
 if(def.baseDims){const f=e.shapes[0];def.rows[0].description=['ADD base '+engineeringNum(f.w)+' × '+engineeringNum(f.h)+' × '+engineeringNum(f.t)];}
 if(def.rail){const r=e.shapes[1];def.rows[1].height=['Width '+engineeringNum(r.h)+'; rise '+engineeringNum(r.t)+' above base'];}
 return '<div class="tablewrap"><table><thead><tr><th>Feature</th><th>Definition</th><th>Location</th></tr></thead><tbody>'+def.rows.map(r=>'<tr><td>'+r.prefix+'</td><td>'+r.description.concat(r.height).join('; ')+'</td><td>'+r.position.join('; ')+'</td></tr>').join('')+'</tbody></table></div>';
}
