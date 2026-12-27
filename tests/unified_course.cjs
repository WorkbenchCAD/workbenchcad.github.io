'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const site=path.resolve(process.argv[2]||'_site');
const nodes=new Map(),storage=new Map(),events=new Map();
const el=s=>{if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',style:{},classList:{remove(){},contains(){return false},toggle(){return false}},setAttribute(){},focus(){}});return nodes.get(s)};
const ctx=vm.createContext({window:{addEventListener(){},scrollTo(){}},document:{querySelector:el,documentElement:{dataset:{}},body:{classList:{remove(){},toggle(){}}},addEventListener(k,f){events.set(k,f)}},location:{hash:''},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>0,clearTimeout(){},confirm:()=>true,assert,console});
const index=fs.readFileSync(path.join(site,'index.html'),'utf8'),scripts=[...index.matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);
const courseScripts=['course-data.js','academy-data.js','academy-visuals.js','academy.js','academy-foundations.js','academy-projects.js','course-app.js'];
assert.deepEqual(scripts,[...courseScripts,'/analytics-client.js']);
for(const name of courseScripts)vm.runInContext(fs.readFileSync(path.join(site,name),'utf8'),ctx,{filename:name});
// Analytics has a separate DOM and never runs in the curriculum VM.
const analyticsClient=fs.readFileSync(path.join(site,'analytics-client.js'),'utf8');
const analyticsFrame=fs.readFileSync(path.join(site,'analytics-frame.js'),'utf8');
new vm.Script(analyticsFrame,{filename:'analytics-frame.js'});
const analyticsNodes=[],analyticsStorage=new Map();
const makeNode=tag=>({tag,children:[],attrs:{},append(...nodes){this.children.push(...nodes)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this[k]=f},remove(){this.removed=true}});
const analyticsBody=makeNode('body');
analyticsBody.append=analyticsBody.appendChild= function(...nodes){this.children.push(...nodes)};
const analyticsDocument={body:analyticsBody,querySelector:s=>s==='link[rel="canonical"]'?{href:'https://workbenchcad.github.io/learn/?private=synthetic#lesson'}:null,createElement:tag=>{const node=makeNode(tag);analyticsNodes.push(node);return node}};
vm.runInNewContext(analyticsClient,{document:analyticsDocument,URL,localStorage:{getItem:k=>analyticsStorage.get(k),setItem:(k,v)=>analyticsStorage.set(k,v),removeItem:k=>analyticsStorage.delete(k)}},{filename:'analytics-client.js'});
const analyticsButton=analyticsNodes.find(n=>n.tag==='button');
assert.ok(analyticsButton,'analytics opt-in control exists');
assert.ok(!analyticsNodes.some(n=>n.tag==='iframe'),'no analytics iframe before consent');
analyticsButton.click();
const frame=analyticsNodes.find(n=>n.tag==='iframe');
assert.equal(frame.attrs.sandbox,'allow-scripts');
assert.equal(frame.referrerPolicy,'no-referrer');
assert.equal(frame.src,'/analytics-frame.html?page=%2Flearn%2F');
analyticsButton.click();
assert.equal(frame.removed,true);
assert.equal(analyticsStorage.size,0);
const routes=vm.runInContext("['home','learn','dashboard','placement','crosswalk','search','sources','privacy',...ACADEMY.flatMap(u=>['unit:'+u.id,'unitcheck:'+u.id,...u.lessons.map(l=>'concept:'+l.id)]),...COURSE_APPLICATIONS.map(p=>'project:'+p.id)]",ctx);
for(const r of routes){
 ctx.location.hash='#'+r;vm.runInContext('route=safeRoute();render();assert.equal(route,location.hash.slice(1))',ctx);
 const page=el('#main').innerHTML;assert.match(page,/<h1>/,r);assert.ok(!page.includes('Practice library')&&!page.includes('Previous course records'),r);
 for(const m of page.matchAll(/(?:href|src)="([^"]+)"/g)){let link=m[1];if(link.startsWith('#')){ctx.location.hash=link;assert.equal(vm.runInContext('safeRoute()',ctx),link.slice(1),r+' '+link);}else if(link.startsWith('projects/'))assert.ok(fs.existsSync(path.join(site,link)),link)}
}
vm.runInContext(`
  assert.equal(ACADEMY_LESSONS.length,40);
  assert.equal(COURSE_APPLICATIONS.length,10);
  assert.equal(PLACEMENT.length,12);
  assert.equal(TOOL_MAP.length,23);
  for(const p of COURSE_APPLICATIONS){
    assert.ok(academyUnit(PROJECT_UNIT[p.id]));
    for(const id of PROJECT_CONCEPTS[p.id])assert.ok(academyLesson(id));
    assert.ok(academyUnitPage(PROJECT_UNIT[p.id]).includes('#project:'+p.id));
    assert.ok(academyLessonPage(PROJECT_CONCEPTS[p.id][0]).includes('#project:'+p.id));
    assert.ok(academyLearn().includes('#project:'+p.id));
    const q=PROJECT_PREDICTIONS[p.id];assert.equal(academyGrade(q,{q0:String(q.answer)},0),true);
    if(p.id==='P10'){const z=p.poses.find(x=>x.angle===0),b=p.poses.find(x=>x.angle===160);assert.deepEqual(applicationGrade(p,'A',{mass:p.mass,centroid:z.centroidZ,overlap:b.overlap,dof:1}),[true,true,true,true]);}
    else for(let i=0;i<2;i++){const r=p.states[i];assert.deepEqual(applicationGrade(p,i?'B':'A',{mass:r.mass,centroid:r.centroid,dimension:r.measurement}),[true,true,true]);assert.equal(applicationGrade(p,i?'B':'A',{mass:'',centroid:r.centroid,dimension:r.measurement}),null);}
  }
  for(const r of ['#practice','#exercises','#lesson:L05','#advanced:WB-A01','#exam:WA1']){location.hash=r;assert.equal(safeRoute(),'learn')}
  const old=defaults();delete old.academy;old.lessons.L01=true;old.records.B01={status:'passed',actual:12,minutes:0,note:'synthetic'};old.projectChecks['P01:A']=true;old.studioChecks.S01=true;
  old.attempts=[{id:'test-1',exam:'WA1',date:'2026-12-26',results:Array.from({length:COURSE_COMPAT.exams[0].options.length},()=>({topic:'synthetic',prompt:'synthetic',correct:true,actual:'2',expected:'2',explanation:'synthetic'})),tol:1,reason:'submitted',minutes:1}];
  const imported=validState(old);assert.equal(imported.lessons.L01,true);assert.equal(imported.projectChecks['P01:A'],true);assert.equal(imported.records.B01.note,'synthetic');assert.equal(imported.attempts[0].score,100);assert.equal(Object.keys(imported.academy.practice).length,0);
  let p=COURSE_APPLICATIONS[0],r=p.states[0],f={dataset:{id:p.id,stage:'A'},querySelector(){return {textContent:''}}};applicationSubmit(f,{mass:r.mass,centroid:r.centroid,dimension:r.measurement});assert.equal(state.projectChecks['P01:A'],true);
  const answers=Object.fromEntries(PLACEMENT.map(([,q],i)=>['q'+i,String(q.answer)]));const out={innerHTML:''};placementSubmit({querySelector:()=>out},answers);assert.ok(out.innerHTML.includes('12 / 12 correct'));
`,ctx);
for(const retired of ['app.js','lessons.js','data.js','v2.js','visual.js','skills-studio.js','advanced.js','models','drawings','learn/l01','learn/advanced-modeling-lab','learn/project-course'])assert.ok(!fs.existsSync(path.join(site,retired)),retired+' must not ship');
for(const m of fs.readFileSync(path.join(site,'sw.js'),'utf8').matchAll(/'(\/[a-z0-9.\/-]*)'/g)){if(m[1]!=='/')assert.ok(fs.existsSync(path.join(site,m[1].slice(1))),m[1])}
console.log(routes.length+' unified production routes rendered, 10 integrated CAD applications, placement check, command reference, old v1 backup, asset boundary and service-worker URLs passed');
