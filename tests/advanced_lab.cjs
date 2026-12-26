const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), crypto=require('node:crypto');
const root=path.resolve(__dirname,'../Upload_1'), handlers={}, groups={};
const ctx=vm.createContext({window:{},FormData:class{constructor(f){this.fields=f.fields}entries(){return Object.entries(this.fields)}},document:{addEventListener(t,fn){handlers[t]=fn},querySelectorAll(s){return groups[s]||[]}},assert});
for(const file of ['advanced-data.js','assembly-data.js','assembly.js','advanced.js']) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
const data=ctx.window.WB_ADVANCED_GEOMETRY;
assert.equal(Object.keys(data).length,5);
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
assert.equal(states,11);
vm.runInContext(`
assert.equal(labCheck('',5,.1),null);
assert.equal(labCheck('NaN',5,.1),null);
assert.equal(labCheck(5.1,5,.1),true);
assert.equal(labCheck(5.101,5,.1),false);
assert.equal(labCheck(-.1,0,.1),true);
assert.match(advancedPage(),/6 projects · 5 part labs/);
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
console.log('Advanced lab: 5 projects, 11 CAD artifact hashes, section assets, checker boundaries, challenge disclosure and sheet controls passed');

const slide=ctx.window.WB_SLIDE,dir=path.join(root,'learn','advanced-modeling-lab');
assert.equal(Object.keys(slide.parts).length,5);
let qty=0;
for(const [key,p] of Object.entries(slide.parts)){
 const bytes=fs.readFileSync(path.join(dir,p.step));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),p.sha256);
 if(key!=='assembly'){qty+=p.quantity;assert.ok(Math.abs(p.volume*p.density-p.mass)<1e-8);assert.match(fs.readFileSync(path.join(dir,p.drawing),'utf8'),/^<svg /)}
}
assert.equal(qty,6);assert.equal(slide.cases.length,9);
vm.runInContext(`
const slide=slideData();
assert.match(advancedPage(),/WB-A05/);
const ap=advancedPage('WB-A05');
for(const re of [/Precision guide slide/,/Component drawings/,/Independent challenge/,/Predict, explore, explain/,/data-slide-range/,/data-slide-check/,/Native mate solver testing pending/])assert.match(ap,re);
assert.equal(slidePose(-41),null);assert.equal(slidePose(41),null);assert.equal(slidePose('NaN'),null);assert.equal(slidePose(''),null);
for(const c of slide.cases){const p=slidePose(c.x);assert.ok(Math.abs(p.mass-c.mass)<1e-6);assert.ok(Math.abs(p.centroidX-c.centroidX)<1e-6);assert.ok(Math.abs(p.overlap-c.overlap)<.001);}
assert.equal(slidePose(32).gap,3);assert.equal(slidePose(33).overlap,0);assert.equal(slidePose(35).overlap,0);assert.ok(slidePose(36).overlap>0);
assert.equal(slidePose(-40).overlap,slidePose(40).overlap);
assert.ok(slideGrade({mass:slidePose(32).mass,centroid:slidePose(32).centroidX,overlap:slidePose(40).overlap,travel:64,dof:1}).every(x=>x.pass));
assert.ok(slideGrade({mass:'',centroid:0,overlap:0,travel:70,dof:2}).every(x=>!x.pass));
`,ctx);
const slideHooks=Object.fromEntries(['carriage','body','x','gap','overlap','centroid','state','range'].map(k=>['[data-slide-'+k+']',{setAttribute(k,v){this[k]=v}}]));
const slideRoot={querySelector:k=>slideHooks[k]};
const range={dataset:{slideRange:''},value:'40',closest:()=>slideRoot};
handlers.input({target:range});assert.equal(slideHooks['[data-slide-carriage]'].transform,'translate(160 0)');assert.match(slideHooks['[data-slide-state]'].textContent,/Interference/);
const preset={dataset:{slidePreset:'-32'},closest:()=>slideRoot};
handlers.click({target:{closest:()=>preset}});assert.equal(slideHooks['[data-slide-range]'].value,-32);assert.match(slideHooks['[data-slide-state]'].textContent,/Within specified travel/);
const result={};const f={dataset:{slideCheck:''},fields:{mass:468.696,centroid:5.36149,overlap:5114.099,travel:64,dof:1},querySelector:()=>result};
handlers.submit({target:f,preventDefault(){}});assert.equal((result.textContent.match(/within tolerance/g)||[]).length,5);
console.log('Assembly lab: 4 part files + neutral 6-instance STEP, 9 pose checks, symmetry, disclosure, motion controls and assessment feedback passed');
