'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const site=path.resolve(process.argv[2]||'_site');
// Check the exact shipped theme token pairs for readable text and controls (WCAG 2.1 AA).
const css=fs.readFileSync(path.join(site,'style.css'),'utf8');
function tokens(selector){const start=css.indexOf(selector+' {'),end=css.indexOf('}',start);assert.ok(start>=0);return Object.fromEntries([...css.slice(start,end).matchAll(/--([\w-]+):(#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3}))(?:;|\s)/g)].map(m=>[m[1],m[2]]))}
function lum(hex){let h=hex.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map((i)=>{const x=parseInt(h.slice(i,i+2),16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0)}
function contrast(a,b){let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
for(const selector of [':root',':root[data-theme=dark]']){
 const t=tokens(selector);
 for(const [a,b,min] of [['text','bg',4.5],['muted','bg',4.5],['text','surface',4.5],['muted','surface',4.5],['navtext','nav',4.5],['accent','accentsoft',4.5],['accent','panel',4.5],['accent','surface',4.5],['good','success-soft',4.5],['control-line','panel',3]]){
  assert.ok(contrast(t[a],t[b])>=min,selector+' '+a+'/'+b);
 }
 assert.ok(contrast('#fff',t.primary)>=4.5);assert.ok(contrast('#fff',t['primary-hover'])>=4.5);
}
assert.equal(tokens(':root').bg,'#ffffff');
const nodes=new Map(),storage=new Map(),events=new Map();
const el=s=>{if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',style:{},classList:{remove(){},contains(){return false},toggle(){return false}},setAttribute(){},focus(){}});return nodes.get(s)};
const ctx=vm.createContext({window:{addEventListener(){},scrollTo(){}},document:{querySelector:el,documentElement:{dataset:{}},body:{classList:{remove(){},toggle(){}}},addEventListener(k,f){events.set(k,f)}},location:{hash:''},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>0,clearTimeout(){},confirm:()=>true,assert,console});
const index=fs.readFileSync(path.join(site,'index.html'),'utf8'),scripts=[...index.matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);
const courseScripts=['course-data.js','academy-data.js','academy-visuals.js','academy.js','academy-foundations.js','academy-projects.js','workspace-tools.js','course-app.js'];
assert.deepEqual(scripts,courseScripts);
for(const name of courseScripts)vm.runInContext(fs.readFileSync(path.join(site,name),'utf8'),ctx,{filename:name});
const routes=vm.runInContext("['home','learn','dashboard','placement','crosswalk','search','mission','settings','faq','updates','bookmarks','review','glossary','calculator',...ACADEMY.flatMap(u=>['unit:'+u.id,'unitcheck:'+u.id,...u.lessons.map(l=>'concept:'+l.id)]),...COURSE_APPLICATIONS.map(p=>'project:'+p.id)]",ctx);
for(const r of routes){
 ctx.location.hash='#'+r;vm.runInContext('route=safeRoute();render();assert.equal(route,location.hash.slice(1))',ctx);
 const page=el('#main').innerHTML;assert.match(page,/<h1>/,r);assert.ok(!page.includes('Practice library')&&!page.includes('Previous course records'),r);
 for(const m of page.matchAll(/(?:href|src)="([^"]+)"/g)){let link=m[1];if(link.startsWith('#')){ctx.location.hash=link;assert.equal(vm.runInContext('safeRoute()',ctx),link.slice(1),r+' '+link);}else if(link.startsWith('projects/'))assert.ok(fs.existsSync(path.join(site,link)),link)}
}
vm.runInContext(`
  // Workspace: v1 migration, validated local data, preferences, reset rollback, and new learning routes.
  const preWorkspace=defaults();delete preWorkspace.workspace;
  assert.deepEqual(validState(preWorkspace).workspace,wbEmpty());
  const fresh=defaults();fresh.theme='system';fresh.workspace.bookmarks=['C01'];fresh.workspace.lessonNotes.C01='<synthetic note>';
  fresh.workspace.last='C01';fresh.workspace.software='Fusion';fresh.workspace.difficulty='advanced';fresh.workspace.units='SI';fresh.workspace.missed['C01:practice:0']=true;
  assert.deepEqual(validState(JSON.parse(JSON.stringify(fresh))).workspace,fresh.workspace);
  assert.equal(validState(fresh).theme,'system');
  for(const broken of [{...fresh.workspace,bookmarks:['C01','C01']},{...fresh.workspace,last:'private'},{...fresh.workspace,missed:{'C01:practice:99':true}},{...fresh.workspace,lessonNotes:{C01:'x'.repeat(4001)}}])assert.throws(()=>wbRestore(broken));
  const beforeWorkspace=state;state=fresh;
  assert.match(wbSettings(),/System/);assert.match(wbSettings(),/Privacy policy/);
  assert.match(wbMission(),/Learning references/);assert.equal((wbFaq().match(/<details>/g)||[]).length,WB_FAQ.length);
  assert.match(wbBookmarks(),/C01/);assert.match(wbLessonTools('C01'),/&lt;synthetic note&gt;/);assert.ok(!wbLessonTools('C01').includes('<synthetic note>'));
  assert.match(wbReview(),/C01:practice:0/);assert.equal(wbNext().id,ACADEMY[3].lessons[0].id);
  assert.match(wbSearchExtra('press pull'),/C32/);assert.match(wbGlossary(),/Design intent/);
  assert.match(lessonTools('C11'),/Fusion · preferred/);
  assert.deepEqual(wbCalculate({shape:'box',a:2,b:3,h:4,rho:5}),{volume:24,mass:120});
  assert.equal(wbCalculate({shape:'cylinder',a:2,h:3,rho:1}).volume,3*Math.PI);
  assert.equal(wbCalculate({shape:'box',a:2,b:3,h:0,rho:1}),null);
  assert.ok(Math.abs(wbConvert({value:25.4,mode:'mm-in'})-1)<1e-12);assert.equal(wbConvert({value:1,mode:'bogus'}),null);assert.match(wbFormat(1e-12),/e-12/);
  for(const type of WB_ORBIT){const [label,min,max]=AD[type];for(const v of [min,max])for(let a=0;a<360;a+=15){let svg=wbOrbitSVG(type,v,a,a);assert.ok(svg.includes('<polygon'));assert.ok(!/NaN|Infinity|undefined/.test(svg));assert.equal(svg,wbOrbitSVG(type,v,a+360,a+360));}}
  let picked=academyLesson('C01');wbTrackMisses('practice','C01',[false,true,true]);assert.equal(state.workspace.missed['C01:practice:0'],true);
  wbTrackMisses('practice','C01',[true,true,true]);assert.equal(state.workspace.missed['C01:practice:0'],undefined);
  state.workspace.missed['C01:practice:0']=true;
  const beforeReset=JSON.stringify(state),oldConfirm=confirm,oldWrite=localStorage.setItem;confirm=()=>false;assert.equal(wbReset(),false);assert.equal(JSON.stringify(state),beforeReset);
  confirm=()=>true;localStorage.setItem=()=>{throw Error('synthetic quota')};assert.equal(wbReset(),false);assert.equal(JSON.stringify(state),beforeReset);
  localStorage.setItem=oldWrite;assert.equal(wbReset(),true);assert.equal(state.workspace.bookmarks.length,0);assert.equal(state.workspace.units,'SI');assert.equal(state.theme,'system');confirm=oldConfirm;state=beforeWorkspace;
  assert.equal(ACADEMY_LESSONS.length,40);
  // Guided route: start, feedback, checked lesson, next recommendation, exact lesson/project links.
  const guideBefore=state;state=defaults();
  assert.match(academyHome(),/href="#concept:C01">Start here/);
  assert.match(academyHome(),/First build: a parametric block/);
  assert.match(academyLessonPage('C01'),/data-form="starter-check"/);
  assert.ok(!academyLessonPage('C02').includes('starter-check'));
  assert.deepEqual(academyStarterGrade({original:'12000',updated:'15000'}),[true,true]);
  assert.deepEqual(academyStarterGrade({original:'',updated:'Infinity'}),[false,false]);
  const starterResult={innerHTML:''};
  academyStarterSubmit({querySelector:()=>starterResult},{original:12000,updated:15000});
  assert.equal(state.workspace.starterChecked,true);
  assert.match(starterResult.innerHTML,/Saved locally/);
  const legacy=defaults();delete legacy.workspace.reviewDue;delete legacy.workspace.starterChecked;
  assert.deepEqual(validState(legacy).workspace,wbEmpty());
  assert.throws(()=>wbRestore({...wbEmpty(),reviewDue:{C01:-1}}));
  assert.throws(()=>wbRestore({...wbEmpty(),starterChecked:'yes'}));
  assert.equal((academyLearn().match(/compact-lesson is-next/g)||[]).length,1);
  assert.match(academyLearn(),/compact-lesson is-next" href="#concept:C01"/);
  assert.ok(!academyLearn().includes('Not started'));
  assert.ok(!academyLearn().includes(academyLesson('C02').goal));
  for(const l of ACADEMY_LESSONS){
    const html=academyLessonPage(l.id);
    assert.equal((html.match(/data-section="lesson-practice"/g)||[]).length,1,l.id);
    assert.ok(!html.includes('data-section="lesson-transfer"')&&!html.includes('data-section="lesson-explanation"'),l.id);
    assert.ok(!html.includes('Try the practice exercise')&&!html.includes('lesson-guide'),l.id);
    assert.equal((html.match(/class="academy-lessonfooter"/g)||[]).length,1,l.id);
    assert.equal((html.match(/data-kind="practice"/g)||[]).length,1,l.id);
    assert.equal((html.match(/data-kind="transfer"/g)||[]).length,1,l.id);
    assert.ok(html.includes('<summary>Lesson tools</summary>'));
  }
  assert.ok(!academyUnitPage('U1').includes('academy-recommendation'));
  function answerData(qs){const d={};qs.forEach((q,i)=>{if(q.kind==='multi'){d['q'+i+'_confirmed']='1';for(const j of q.answer)d['q'+i+'_'+j]='1'}else d['q'+i]=String(q.answer)});return d}
  const firstLesson=academyLesson('C01'),practiceResult={innerHTML:''},transferResult={innerHTML:''};
  academySubmit({dataset:{id:'C01',kind:'practice'},querySelector:()=>practiceResult},answerData(firstLesson.practice));
  assert.match(practiceResult.innerHTML,/Practice complete/);
  assert.ok(!practiceResult.innerHTML.includes('data-section='));
  const wrongResult={innerHTML:''};
  academySubmit({dataset:{id:'C01',kind:'practice'},querySelector:()=>wrongResult},{});
  assert.match(wrongResult.innerHTML,/data-section="lesson-explanation"/);
  academySubmit({dataset:{id:'C01',kind:'practice'},querySelector:()=>practiceResult},answerData(firstLesson.practice));
  academySubmit({dataset:{id:'C01',kind:'transfer'},querySelector:()=>transferResult},answerData([firstLesson.transfer]));
  assert.equal(academyStatus(firstLesson),'Checked');
  assert.ok(state.workspace.reviewDue.C01>Date.now());
  assert.equal(wbDueLessons(state.workspace.reviewDue.C01-1).length,0);
  assert.equal(wbDueLessons(state.workspace.reviewDue.C01)[0].id,'C01');
  state.workspace.reviewDue.C01=0;
  assert.match(wbReview(),/Refresh earlier concepts/);
  const spacedResult={innerHTML:''},spacedButton={setAttribute(){}};
  wbReviewSubmit({dataset:{key:'C01:review:0'},querySelector:s=>s==='button'?spacedButton:spacedResult},answerData([firstLesson.review]));
  assert.match(spacedResult.innerHTML,/revisit this concept in a week/);
  assert.equal(wbDueLessons().length,0);
  assert.ok(state.workspace.reviewDue.C01>Date.now()+6*WB_DAY);
  assert.match(transferResult.innerHTML,/Concept checked/);
  assert.ok(!transferResult.innerHTML.includes('Next concept')&&!transferResult.innerHTML.includes('data-section='));
  assert.match(academyLessonPage('C01'),/href="#concept:C02">Next concept/);
  state.workspace.last='C01';
  assert.match(academyHome(),/href="#concept:C02">Continue learning/);
  assert.match(academyHome(),/href="#concept:C01">Resume last lesson/);
  assert.match(academyLearn(),/compact-lesson is-next" href="#concept:C02"/);
  const unitResult={innerHTML:''};academySubmit({dataset:{id:'U1',kind:'unit'},querySelector:()=>unitResult},answerData(academyUnit('U1').lessons.map(l=>l.review)));
  for(const l of academyUnit('U1').lessons)assert.ok(unitResult.innerHTML.includes('href="#concept:'+l.id+'"'));
  for(const p of COURSE_APPLICATIONS)for(const id of PROJECT_CONCEPTS[p.id]){
    assert.ok(academyProjectPage(p.id).includes('href="#concept:'+id+'"'));
    assert.ok(academyLessonPage(id).includes('href="#project:'+p.id+'"'));
  }
  state=guideBefore;

  // Exercise the published answer keys after option shuffling.
  for(const lesson of ACADEMY_LESSONS){
    for(const q of [...lesson.practice,lesson.transfer,lesson.review]){
      const data={q0:String(q.answer)};
      if(q.kind==='multi'){
        data.q0_confirmed='1';
        for(const index of q.answer)data['q0_'+index]='1';
      }
      assert.equal(academyGrade(q,data,0),true,lesson.id+' '+q.prompt);
      assert.equal(academyGrade(q,{},0),false);
      if(q.kind==='number'){
        assert.equal(academyGrade(q,{q0:' '},0),false);
        assert.equal(academyGrade(q,{q0:'Infinity'},0),false);
        assert.equal(academyGrade(q,{q0:String(q.answer+q.tolerance)},0),true);
        assert.equal(academyGrade(q,{q0:String(q.answer+2*q.tolerance)},0),false);
      }else if(q.kind==='multi'){
        delete data.q0_confirmed;
        assert.equal(academyGrade(q,data,0),false);
      }else{
        assert.equal(academyGrade(q,{q0:String((q.answer+1)%q.options.length)},0),false);
      }
    }
  }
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
  for(const [oldRoute,newRoute] of [['#privacy','settings'],['#sources','mission']]){location.hash=oldRoute;assert.equal(safeRoute(),newRoute)}
  for(const r of ['#practice','#exercises','#lesson:L05','#advanced:WB-A01','#exam:WA1']){location.hash=r;assert.equal(safeRoute(),'learn')}
  const old=defaults();delete old.academy;old.lessons.L01=true;old.records.B01={status:'passed',actual:12,minutes:0,note:'synthetic'};old.projectChecks['P01:A']=true;old.studioChecks.S01=true;
  old.attempts=[{id:'test-1',exam:'WA1',date:'2026-12-26',results:Array.from({length:COURSE_COMPAT.exams[0].options.length},()=>({topic:'synthetic',prompt:'synthetic',correct:true,actual:'2',expected:'2',explanation:'synthetic'})),tol:1,reason:'submitted',minutes:1}];
  const imported=validState(old);assert.equal(imported.lessons.L01,true);assert.equal(imported.projectChecks['P01:A'],true);assert.equal(imported.records.B01.note,'synthetic');assert.equal(imported.attempts[0].score,100);assert.equal(Object.keys(imported.academy.practice).length,0);
  let p=COURSE_APPLICATIONS[0],r=p.states[0],f={dataset:{id:p.id,stage:'A'},querySelector(){return {textContent:''}}};applicationSubmit(f,{mass:r.mass,centroid:r.centroid,dimension:r.measurement});assert.equal(state.projectChecks['P01:A'],true);
  // Placement is an unscored diagnostic, with one visible step and no learning-record writes.
  const placementHTML=academyPlacement();
  assert.match(placementHTML,/Question 1 of 12/);
  assert.equal((placementHTML.match(/data-placement-step="/g)||[]).length,12);
  assert.equal((placementHTML.match(/data-placement-step="[0-9]+" hidden/g)||[]).length,11);
  assert.match(placementHTML,/novalidate/);
  assert.equal(PLACEMENT.filter(([,q])=>q.kind==='number').length,2);
  for(const [id,q] of PLACEMENT){
    assert.ok(academyUnit(id));
    if(q.kind==='choice'){assert.equal(q.options.length,3);assert.equal(new Set(q.options).size,3);assert.ok(q.options[q.answer]);}
  }
  const answers=Object.fromEntries(PLACEMENT.map(([,q],i)=>['q'+i,String(q.answer)]));
  assert.equal(placementAnswered(answers),12);
  assert.equal(placementAnswered({q0:'99',q1:' ',q8:'Infinity'}),0);
  assert.equal(placementAnswered({q0:'0',q1:'25'}),2);
  const priorPlacement=JSON.stringify(state),priorPlacementStorage=localStorage.getItem('workbench-cad-v1');
  const controls=new Map(),steps=PLACEMENT.map((_,i)=>({hidden:i!==0,querySelector:()=>({focus(){}})}));
  const placementForm={dataset:{step:'0'},querySelectorAll:()=>steps,querySelector(key){if(!controls.has(key))controls.set(key,{innerHTML:'',textContent:'',focus(){}});return controls.get(key)},reset(){}};
  placementAdvance(placementForm,{q0:answers.q0});
  assert.equal(placementForm.dataset.step,'1');
  assert.equal(steps.filter(x=>!x.hidden).length,1);assert.equal(steps[1].hidden,false);
  assert.equal(controls.get('[data-placement-position]').textContent,'Question 2 of 12');
  assert.equal(controls.get('[data-placement-answered]').textContent,'1 answered');
  placementAction(placementForm,'back');assert.equal(placementForm.dataset.step,'0');
  assert.equal(controls.get('[data-placement-action="back"]').disabled,true);
  placementShowStep(placementForm,11);
  assert.equal(controls.get('[data-placement-next]').textContent,'See recommended starting point');
  placementAdvance(placementForm,answers);
  assert.ok(controls.get('.academy-result').innerHTML.includes('12 / 12 correct'));
  assert.equal(controls.get('[data-placement-flow]').hidden,true);
  placementAction(placementForm,'restart');
  assert.equal(placementForm.dataset.step,'0');assert.equal(controls.get('[data-placement-flow]').hidden,false);
  assert.equal(controls.get('.academy-result').innerHTML,'');
  const out={innerHTML:''};const missing={...answers};delete missing.q0;placementSubmit({querySelector:()=>out},missing);
  assert.ok(out.innerHTML.includes('11 / 12 correct'));assert.ok(out.innerHTML.includes('Unanswered'));
  assert.ok(out.innerHTML.includes('Recommended: start with Think in 3D'));
  assert.equal(JSON.stringify(state),priorPlacement);
  assert.equal(localStorage.getItem('workbench-cad-v1'),priorPlacementStorage);
`,ctx);
// Two independent tabs share only the synthetic progress store.
function openTab(){
  const elements=new Map();
  const querySelector=selector=>{
    if(!elements.has(selector))elements.set(selector,{innerHTML:'',textContent:'',style:{},setAttribute(){},focus(){}});
    return elements.get(selector);
  };
  const tab=vm.createContext({...ctx,location:{hash:''},document:{...ctx.document,querySelector,documentElement:{dataset:{}}}});
  for(const name of courseScripts)vm.runInContext(fs.readFileSync(path.join(site,name),'utf8'),tab,{filename:name});
  return code=>vm.runInContext(code,tab);
}
storage.clear();
const first=openTab(),second=openTab();
first("wbRemember('C01');assert.equal(wbCommit(w=>{w.lessonNotes.C01='synthetic'}),true)");
const newer=storage.get('workbench-cad-v1');
second("wbRemember('C02');assert.equal(state.workspace.last,null);assert.match($('#toast').textContent,/reload/)");
assert.equal(storage.get('workbench-cad-v1'),newer);
second("assert.equal(wbReset(),false);assert.equal(wbCommit(w=>{w.units='SI'}),false)");
assert.equal(storage.get('workbench-cad-v1'),newer);
storage.set('workbench-cad-v1',JSON.stringify(JSON.parse(newer),null,2));
const refreshed=openTab();
refreshed("assert.equal(state.workspace.lessonNotes.C01,'synthetic');assert.equal(wbReset(),true)");
const reset=storage.get('workbench-cad-v1');
first("wbRemember('C03');assert.equal(state.workspace.last,'C01')");
assert.equal(storage.get('workbench-cad-v1'),reset);
refreshed("assert.equal(wbCommit(w=>{w.units='SI'}),true)");
storage.delete('workbench-cad-v1');
refreshed("assert.equal(wbCommit(w=>{w.units='IPS'}),false)");
assert.equal(storage.size,0);
// Import must recheck the source after the asynchronous file read.
const importTab=openTab();
const input={target:{files:[{size:1,text:async()=>importTab("JSON.stringify(defaults())")}],value:'fixture'}};
const importBackup=importTab("$('#import').onchange");
const duringImport=importBackup(input);
storage.set('workbench-cad-v1',newer);
duringImport.then(()=>{
  assert.equal(storage.get('workbench-cad-v1'),newer);
  assert.equal(input.target.value,'');
  const current=openTab();
  assert.equal(current("state.workspace.lessonNotes.C01"),'synthetic');
  const previous=current("JSON.stringify(state)");
  const get=ctx.localStorage.getItem;
  ctx.localStorage.getItem=()=>{throw Error('synthetic read failure')};
  current("assert.equal(wbCommit(w=>{w.units='SI'}),false)");
  ctx.localStorage.getItem=get;
  assert.equal(current("JSON.stringify(state)"),previous);
  assert.equal(storage.get('workbench-cad-v1'),newer);
  return current("$('#import').onchange")(input);
}).then(()=>{
  assert.equal(JSON.parse(storage.get('workbench-cad-v1')).workspace.last,null);
  console.log('Progress guard: stale tabs, reset, deleted storage, import race, read failure and current import passed');
}).catch(error=>{console.error(error);process.exitCode=1});
for(const retired of ['app.js','lessons.js','data.js','v2.js','visual.js','skills-studio.js','advanced.js','models','drawings','learn/l01','learn/advanced-modeling-lab','learn/project-course'])assert.ok(!fs.existsSync(path.join(site,retired)),retired+' must not ship');
for(const m of fs.readFileSync(path.join(site,'sw.js'),'utf8').matchAll(/'(\/[a-z0-9.\/-]*)'/g)){if(m[1]!=='/')assert.ok(fs.existsSync(path.join(site,m[1].slice(1))),m[1])}
console.log(routes.length+' unified production routes rendered, 10 integrated CAD applications, placement check, command reference, old v1 backup, asset boundary and service-worker URLs passed');
