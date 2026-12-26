const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), crypto=require('node:crypto');
const root=path.resolve(__dirname,'../Upload_1'), ctx=vm.createContext({window:{},document:{addEventListener(){}},assert});
for(const file of ['advanced-data.js','advanced.js']) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
const data=ctx.window.WB_ADVANCED_GEOMETRY;
assert.equal(Object.keys(data).length,3);
for(const [id,g] of Object.entries(data)){
 const dir=path.join(root,'learn','advanced-modeling-lab');
 assert.equal(g.stages.length,2);
 for(const stage of g.stages){
  assert.ok(Math.abs(stage.volume-stage.analyticVolume)<.001, id);
  assert.ok(Math.abs(stage.mass-stage.volume*.0027)<.00001,id);
  const step=fs.readFileSync(path.join(dir,stage.step));
  assert.match(step.toString('utf8'),/^ISO-10303-21;/);
  assert.equal(crypto.createHash('sha256').update(step).digest('hex'),stage.sha256);
 }
 for(const file of [g.drawing,g.slug+'-preview.svg']) assert.match(fs.readFileSync(path.join(dir,file),'utf8'),/^<svg /);
 assert.ok(g.stages[1].volume>g.stages[0].volume,id);
}
vm.runInContext(`
assert.equal(labCheck('',5,.1),null);
assert.equal(labCheck('NaN',5,.1),null);
assert.equal(labCheck(5.1,5,.1),true);
assert.equal(labCheck(5.101,5,.1),false);
assert.equal(labCheck(-.1,0,.1),true);
assert.match(advancedPage(),/3 projects · 6 model states/);
for(const id of Object.keys(LAB)){
 const out=advancedPage(id);
 assert.match(out,/Independent rebuild/);
 assert.match(out,/Guided build/);
 assert.match(out,/REV A/);
 assert.match(out,/REV B/);
 assert.match(out,/data-lab-check/);
 assert.match(out,/Download reference STEP/);
 assert.ok(LAB[id].steps.length>=6);
}
`,ctx);
console.log('Advanced lab: 3 projects, 6 artifact hashes, drawing assets, volume/mass relations, routes and checker boundaries passed');
