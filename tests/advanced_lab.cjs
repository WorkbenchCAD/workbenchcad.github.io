const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), crypto=require('node:crypto');
const root=path.resolve(__dirname,'../Upload_1'), handlers={}, groups={};
const ctx=vm.createContext({window:{},document:{addEventListener(t,fn){handlers[t]=fn},querySelectorAll(s){return groups[s]||[]}},assert});
for(const file of ['advanced-data.js','advanced.js']) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
const data=ctx.window.WB_ADVANCED_GEOMETRY;
assert.equal(Object.keys(data).length,4);
let states=0;
for(const [id,g] of Object.entries(data)){
 const dir=path.join(root,'learn','advanced-modeling-lab');
 assert.equal(g.stages.length,id==='WB-A04'?3:2);
 states+=g.stages.length;
 for(const stage of g.stages){
  assert.ok(Math.abs(stage.volume-stage.analyticVolume)<.001,id);
  assert.ok(Math.abs(stage.mass-stage.volume*.0027)<.00001,id);
  const step=fs.readFileSync(path.join(dir,stage.step));
  assert.match(step.toString('utf8'),/^ISO-10303-21;/);
  assert.equal(crypto.createHash('sha256').update(step).digest('hex'),stage.sha256);
 }
 for(const file of [g.drawing,g.section,g.slug+'-preview.svg']) assert.match(fs.readFileSync(path.join(dir,file),'utf8'),/^<svg /);
 assert.match(fs.readFileSync(path.join(dir,g.section),'utf8'),/fill="url\(#hatch\)"/);
 assert.ok(g.stages[1].volume>g.stages[0].volume,id);
 if(id==='WB-A04'){assert.ok(g.stages[2].mass<g.stages[1].mass);assert.ok(g.stages[2].mass>g.stages[0].mass)}
}
assert.equal(states,9);
vm.runInContext(`
assert.equal(labCheck('',5,.1),null);
assert.equal(labCheck('NaN',5,.1),null);
assert.equal(labCheck(5.1,5,.1),true);
assert.equal(labCheck(5.101,5,.1),false);
assert.equal(labCheck(-.1,0,.1),true);
assert.match(advancedPage(),/4 projects · 9 model states/);
for(const id of Object.keys(LAB)){
 const out=advancedPage(id);
 assert.match(out,/Independent rebuild/);
 assert.match(out,/Guided build/);
 assert.match(out,/Independent challenge/);
 assert.match(out,/Removed section/);
 assert.match(out,/Feature dependency plan/);
 assert.match(out,/Rebuild acceptance checklist/);
 assert.equal((out.match(/data-lab-check=/g)||[]).length,id==='WB-A04'?3:2);
 if(id==='WB-A04'){assert.match(out,/Configuration matrix/);assert.match(out,/Suppressed/);}
 else {assert.match(out,/REV A/);assert.match(out,/REV B/);}
 assert.match(out,/Download reference STEP/);
 assert.ok(LAB[id].steps.length>=6);
}
`,ctx);
const btn=(dataset)=>({dataset,attrs:{},setAttribute(k,v){this.attrs[k]=v},classList:{toggle(){}}});
const guided=btn({labMode:'guided'}),challenge=btn({labMode:'challenge'}),solution={tagName:'DETAILS',hidden:false,open:true},walkthrough={tagName:'SECTION',hidden:false};
groups['[data-lab-mode]']=[guided,challenge];groups['.lab-guide']=[solution,walkthrough];
handlers.click({target:{closest:()=>challenge}});
assert.equal(challenge.attrs['aria-pressed'],'true');assert.equal(guided.attrs['aria-pressed'],'false');assert.ok(solution.hidden&&walkthrough.hidden&&!solution.open);
handlers.click({target:{closest:()=>guided}});assert.ok(!solution.hidden&&!walkthrough.hidden);
const orth=btn({labSheet:'orthographic',src:'orth.svg'}),section=btn({labSheet:'section',src:'section.svg'});
const hooks=Object.fromEntries(['title','image','full','open','download'].map(k=>['[data-lab-'+(k==='title'?'sheet-title':k)+']',{}]));
const panel={querySelectorAll:()=>[orth,section],querySelector:k=>hooks[k]};
section.closest=orth.closest=()=>panel;
handlers.click({target:{closest:()=>section}});
assert.equal(hooks['[data-lab-image]'].src,'section.svg');assert.match(hooks['[data-lab-sheet-title]'].textContent,/Removed section/);
for(const k of ['full','open','download'])assert.equal(hooks['[data-lab-'+k+']'].href,'section.svg');
handlers.click({target:{closest:()=>orth}});
assert.equal(hooks['[data-lab-image]'].src,'orth.svg');assert.equal(orth.attrs['aria-pressed'],'true');
console.log('Advanced lab: 4 projects, 9 CAD artifact hashes, section assets, checker boundaries, challenge disclosure and sheet controls passed');
