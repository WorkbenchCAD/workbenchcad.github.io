const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../Upload_1'),ctx=vm.createContext({window:{},assert});
for(const f of ['data.js',...Array.from({length:6},(_,i)=>'engineering-views-'+(i+1)+'.js'),'engineering.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
vm.runInContext(`
assert.equal(Object.keys(window.ENGINEERING_VIEWS).length,162);
for(const e of window.EXERCISES){
 const [b,v,sec]=window.ENGINEERING_VIEWS[e.id];
 assert.equal(v.length,3);
 assert.ok(v.every(([visible,hidden])=>visible.startsWith('M')&&typeof hidden==='string'));
 assert.ok(b.every(Number.isFinite));
 const groups=engineeringGroups(e);
 assert.equal(groups.reduce((s,g)=>s+g.indices.length,0),e.shapes.length);
 assert.equal(new Set(groups.flatMap(g=>g.indices)).size,e.shapes.length);
 for(const g of groups){if(g.shape.kind!=='circle')continue;
  assert.ok(g.indices.every(i=>{const p=e.shapes[i];return p.kind==='circle'&&p.r===g.shape.r&&p.op===g.shape.op&&p.z===g.shape.z&&p.t===g.shape.t}));
  const grid=engineeringGrid(g.centers);const circular=engineeringCircularPattern(g.centers);if(circular){for(let j=0;j<g.centers.length;j++){const a=(circular.seed+j*circular.step)*Math.PI/180;assert.ok(g.centers.some(q=>Math.hypot(q[0]-circular.x-circular.r*Math.cos(a),q[1]-circular.y-circular.r*Math.sin(a))<1e-6));}}
  if(grid){const reconstructed=grid.xs.flatMap(x=>grid.ys.map(y=>[x,y]));assert.equal(reconstructed.length,g.centers.length);assert.ok(reconstructed.every(p=>g.centers.some(q=>p[0]===q[0]&&p[1]===q[1])));}
 }
 const sheet=engineeringSheet(e);
 for(const label of ['TOP (+Z)','FRONT (−Y)','RIGHT (+X)','Third-angle arrangement','PART / MODEL ID'])assert.ok(sheet.includes(label),e.id);
 assert.doesNotMatch(sheet,/NaN|Infinity|undefined/);
 if(sec)assert.ok(sheet.includes('REMOVED SECTION A–A')&&sheet.includes('fill-rule="evenodd"'));
 if(e.title.startsWith('Linked modular rail')){
  const hole=groups.find(g=>g.shape.kind==='circle');assert.equal(hole.indices.length,10);
  assert.equal((sheet.match(/10X Ø/g)||[]).length,1);
  assert.ok(sheet.includes('5 columns × 2 rows'));
  assert.equal(engineeringDefinition(e).rows.length,3);
 }
}
const flange=engineeringSheet(window.EXERCISES.find(e=>e.id==='I01'));assert.ok(flange.includes('Ø54 PCD'));
const roller=engineeringSheet(window.EXERCISES.find(e=>e.id==='B04'));assert.ok(roller.includes('Concentric / same centers as F1'));
`,ctx);
console.log('162 engineering sheets: three projections, grouped feature/pattern reconstruction, non-redundant rail callout, section and exact model coverage passed');
