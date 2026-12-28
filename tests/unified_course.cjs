'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const site=path.resolve(process.argv[2]||'_site');
const nodes=new Map(),storage=new Map(),events=new Map();
const el=s=>{if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',style:{},classList:{remove(){},contains(){return false},toggle(){return false}},setAttribute(){},focus(){}});return nodes.get(s)};
const ctx=vm.createContext({window:{addEventListener(){},scrollTo(){}},document:{querySelector:el,documentElement:{dataset:{}},body:{classList:{remove(){},toggle(){}}},addEventListener(k,f){events.set(k,f)}},location:{hash:''},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>0,clearTimeout(){},confirm:()=>true,assert,console});
const index=fs.readFileSync(path.join(site,'index.html'),'utf8'),scripts=[...index.matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);
const courseScripts=['course-data.js','academy-data.js','academy-visuals.js','academy.js','academy-foundations.js','academy-projects.js','workspace-tools.js','course-app.js'];
assert.deepEqual(scripts,[...courseScripts,'/analytics-client.js?v=10']);
for(const name of courseScripts)vm.runInContext(fs.readFileSync(path.join(site,name),'utf8'),ctx,{filename:name});
// Analytics has a separate DOM and never runs in the curriculum VM.
const analyticsClient=fs.readFileSync(path.join(site,'analytics-client.js'),'utf8');
const analyticsFrame=fs.readFileSync(path.join(site,'analytics-frame.js'),'utf8');
const makeNode=tag=>({tag,children:[],attrs:{},append(...nodes){this.children.push(...nodes)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this[k]=f},remove(){this.removed=true}});
function consentFixture(saved,search='',canonical='https://workbenchcad.github.io/learn/?private=synthetic#lesson',quotaFull=false,legacy=null) {
 const items=[],messages=[],handlers={},storage=new Map(saved?[['workbench-analytics-preference-v4',saved]]:[]);
 if(legacy!==null)storage.set('workbench-analytics-preference-v3',legacy);
 const body=makeNode('body');
 const document={body,location:{search},querySelector:s=>s==='link[rel="canonical"]'?{href:canonical}:null,createElement:tag=>{const node=makeNode(tag);if(tag==='iframe')node.contentWindow={postMessage:(data,origin)=>messages.push({data,origin})};items.push(node);return node}};
 vm.runInNewContext(analyticsClient,{window:{addEventListener:(k,f)=>{handlers[k]=f}},document,URL,URLSearchParams,localStorage:{getItem:k=>storage.get(k),setItem(k,v){if(quotaFull)throw Error("Quota");storage.set(k,v)},removeItem:k=>storage.delete(k)}},{filename:'analytics-client.js'});
 return {items,messages,handlers,storage,button:name=>items.find(n=>n.tag==='button'&&n.textContent===name),panel:items.find(n=>n.tag==='section')};
}
const oldAllowed=consentFixture(null,'',undefined,false,'yes');
assert.equal(oldAllowed.panel.hidden,false,'renew opt-in for changed consent signal');
assert.ok(!oldAllowed.items.some(n=>n.tag==='iframe'));
const oldDeclined=consentFixture(null,'',undefined,false,'no');
assert.equal(oldDeclined.panel.hidden,true,'retain previous declines');
assert.ok(!oldDeclined.items.some(n=>n.tag==='iframe'));
const consent=consentFixture();
assert.equal(consent.panel.hidden,false);
assert.ok(!consent.items.some(n=>n.tag==='iframe'));
consent.button('Decline analytics').click();
assert.ok(!consent.items.some(n=>n.tag==='iframe'));
assert.equal(consent.storage.get('workbench-analytics-preference-v4'),'no');
consent.button('Privacy settings').click();
consent.button('Allow analytics').click();
const frame=consent.items.find(n=>n.tag==='iframe');
assert.equal(frame.attrs.sandbox,'allow-scripts');
assert.equal(frame.referrerPolicy,'no-referrer');
assert.equal(frame.src,'/analytics-frame.html?v=10');
assert.equal(consent.storage.get('workbench-analytics-preference-v4'),'yes');
assert.equal(consent.messages.length,0,'wait for the frame load');
frame.load();
assert.equal(consent.messages.length,1);
assert.equal(JSON.stringify(consent.messages[0].data),JSON.stringify({type:'workbench:analytics:init',path:'/learn/',debug:false}));
assert.equal(consent.messages[0].origin,'*');
consent.button('Privacy settings').click();
consent.button('Decline analytics').click();
assert.equal(frame.removed,true);
frame.load();
assert.equal(consent.messages.length,1,'revoked frame cannot initialize');
consent.button('Privacy settings').click();
consent.button('Allow analytics').click();
assert.equal(consent.items.filter(n=>n.tag==='iframe').length,1,'one measurement attempt per document');
assert.ok(!consentFixture('no','?wb_analytics_debug=1').items.some(n=>n.tag==='iframe'));
assert.ok(!consentFixture('yes','','https://workbenchcad.github.io/feedback/').items.some(n=>n.tag==='iframe'));
assert.ok(!consentFixture('yes','','https://example.com/').items.some(n=>n.tag==='iframe'));
const fullStore=consentFixture('yes','?wb_analytics_debug=1',undefined,true);
fullStore.button('Decline analytics').click();
assert.ok(fullStore.items.find(n=>n.tag==='iframe').removed);
assert.equal(fullStore.storage.has('workbench-analytics-preference-v4'),false);
const debugConsent=consentFixture('yes','?wb_analytics_debug=1&private=synthetic');
const debugFrame=debugConsent.items.find(n=>n.tag==='iframe');
debugFrame.load();
assert.equal(debugConsent.messages[0].data.debug,true);
assert.equal(debugConsent.messages[0].data.path,'/learn/');
const otherTab=consentFixture('yes');
otherTab.handlers.storage({key:'workbench-cad-v1',newValue:'synthetic'});
assert.ok(!otherTab.items.find(n=>n.tag==='iframe').removed);
otherTab.handlers.storage({key:'workbench-analytics-preference-v4',newValue:'no'});
assert.ok(otherTab.items.find(n=>n.tag==='iframe').removed);
const output=debugConsent.items.find(n=>n.tag==='output');
const initial=output.textContent;
debugConsent.handlers.message({source:{},origin:'null',data:{type:'workbench:analytics:status',status:'collection-2xx'}});
assert.equal(output.textContent,initial);
debugConsent.handlers.message({source:debugFrame.contentWindow,origin:'null',data:{type:'workbench:analytics:status',status:'private data'}});
assert.equal(output.textContent,initial);
debugConsent.handlers.message({source:debugFrame.contentWindow,origin:'null',data:{type:'workbench:analytics:status',status:'collection-2xx'}});
assert.match(output.textContent,/GA4 Realtime/);
for (const status of ['tag-loaded','processed','collection-observed']) {
 debugConsent.handlers.message({source:debugFrame.contentWindow,origin:'null',data:{type:'workbench:analytics:status',status}});
 assert.match(output.textContent,/GA4 Realtime/);
}
// Verify canonical-parent authentication, one standard configuration and redacted debug notices.
function frameFixture(top=false,frameOrigin='null',lockCookie=false) {
 const messages=[],handlers={},scripts=[],docHandlers={};
 let resourceCallback;
 const parent={postMessage:(data,origin)=>messages.push({data,origin})};
 const window={parent,origin:frameOrigin,addEventListener:(k,f)=>{handlers[k]=f},PerformanceObserver:class{constructor(fn){resourceCallback=fn}observe(opts){assert.equal(opts.type,'resource')}}};
 if(top)window.parent=window;
 const document={createElement:()=>({}),head:{append:n=>scripts.push(n)},addEventListener:(k,f)=>{docHandlers[k]=f}};
 // Reproduce the throwing native cookie accessor on a sandboxed document.
 Object.defineProperty(document, 'cookie', {
   configurable:!lockCookie,
   get(){throw Error('Sandboxed document')},
   set(){throw Error('Sandboxed document')}
 });
 vm.runInNewContext(analyticsFrame,{window,URL,Date,document},{filename:'analytics-frame.js'});
 function init(path='/learn/c01/',debug=false,origin='https://workbenchcad.github.io',source=parent){handlers.message?.({source,origin,data:{type:'workbench:analytics:init',path,debug}})}
 return {window,document,parent,messages,handlers,scripts,docHandlers,init,resource:list=>resourceCallback({getEntries:()=>list})};
}
const unisolated=frameFixture(false,'https://workbenchcad.github.io');
unisolated.init();
assert.equal(unisolated.scripts.length,0,'require an opaque origin');
const locked=frameFixture(false,'null',true);
locked.init('/',true);
assert.equal(locked.scripts.length,0,'fail closed if the cookie barrier cannot be installed');
assert.equal(locked.messages[0].data.status,'runtime-error');
const runtime=frameFixture();
assert.equal(runtime.scripts.length,0,'no tag until authenticated parent message');
runtime.init('/learn/',false,'https://example.com');
runtime.init('/learn/',false,'https://workbenchcad.github.io',{});
for(const route of ['/learn/c00/','/learn/c41/','/learn/arbitrary-slug/','/dashboard/','/feedback/','/learn/c01/?private=synthetic','/learn/c01/#note','https://example.com/'])runtime.init(route);
assert.equal(runtime.scripts.length,0);
runtime.init();
runtime.init();
assert.equal(runtime.scripts.length,2);
assert.equal(runtime.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id=G-4WFLY7LMW2');
assert.equal(runtime.scripts[0].referrerPolicy,'no-referrer');
assert.equal(runtime.scripts[1].src,'https://www.googletagmanager.com/gtm.js?id=GTM-5RX4S7VB');
assert.equal(runtime.scripts[1].async,true);
assert.equal(runtime.scripts[1].referrerPolicy,'no-referrer');
assert.equal(runtime.window.dataLayer.length,6);
assert.equal(runtime.window.dataLayer[5].event,'gtm.js');
assert.equal(Number.isFinite(runtime.window.dataLayer[5]['gtm.start']),true);
assert.equal(runtime.window.dataLayer[5].page_location,'https://workbenchcad.github.io/learn/c01/');
assert.equal(runtime.document.cookie,'');
runtime.document.cookie='synthetic=discard';
assert.equal(runtime.document.cookie,'');
const commands=runtime.window.dataLayer.slice(0,5).map(e=>Array.from(e));
assert.equal(JSON.stringify(commands.map(e=>e[0])),JSON.stringify(['js','consent','consent','config','event']));
const consentSettings=commands[1][2];
assert.equal(consentSettings.analytics_storage,'denied');
for(const key of ['ad_storage','ad_user_data','ad_personalization'])assert.equal(consentSettings[key],'denied');
assert.equal(commands[2][1],'update');
assert.equal(commands[2][2].analytics_storage,'granted');
for(const key of ['ad_storage','ad_user_data','ad_personalization'])assert.equal(commands[2][2][key],'denied');
const config=commands[3];
assert.equal(config[1],'G-4WFLY7LMW2');
assert.equal(config[2].send_page_view,false);
assert.match(config[2].client_id,/^\d+\.\d+$/);
assert.equal(config[2].page_location,'https://workbenchcad.github.io/learn/c01/');
assert.equal(config[2].page_referrer,'');
assert.equal(config[2].page_title,'Workbench CAD');
assert.equal(config[2].allow_google_signals,false);
assert.equal(config[2].allow_ad_personalization_signals,false);
assert.deepEqual(commands[4].slice(0,2),['event','page_view']);
assert.equal(commands[4][2].send_to,config[1]);
assert.equal(Number.isInteger(commands[4][2].session_id),true);
assert.equal(commands[4][2].page_location,config[2].page_location);
assert.equal(commands[4][2].page_referrer,'');
assert.equal(commands[4][2].debug_mode,undefined);
assert.equal(commands[4][2].event_callback,undefined);
runtime.scripts[0].onload();
assert.equal(runtime.messages.length,0);
const debugRuntime=frameFixture();
debugRuntime.init('/',true);
assert.equal(debugRuntime.window.dataLayer[4][2].debug_mode,true);
debugRuntime.scripts[0].onload();
debugRuntime.window.dataLayer[4][2].event_callback();
debugRuntime.handlers.error({message:'private data'});
const collect='https://region1.google-analytics.com/g/collect?tid=G-4WFLY7LMW2&en=page_view&dl=https%3A%2F%2Fworkbenchcad.github.io%2F';
debugRuntime.resource([
 {name:collect+'&cid=synthetic-secret',responseStatus:204},
 {name:collect,responseStatus:0},
 {name:collect,responseStatus:403},
 {name:collect+'analytics-frame.html',responseStatus:204},
 {name:collect.replace('page_view','session_start'),responseStatus:200},
 {name:collect.replace('G-4WFLY7LMW2','G-OTHER'),responseStatus:200},
 {name:collect.replace('region1.google-analytics.com','example.com'),responseStatus:200}
]);
debugRuntime.docHandlers.securitypolicyviolation({effectiveDirective:'connect-src',blockedURI:'https://example.com/private'});
assert.equal(JSON.stringify(debugRuntime.messages.map(m=>m.data.status)),JSON.stringify(['tag-loaded','processed','runtime-error','collection-2xx','collection-observed','collection-error','blocked']));
assert.ok(!JSON.stringify(debugRuntime.messages).includes('synthetic-secret')&&!JSON.stringify(debugRuntime.messages).includes('private'));
const topRuntime=frameFixture(true);
topRuntime.init();
assert.equal(topRuntime.scripts.length,0);
// A cached shell must use its own consent client, even with debug parameters.
async function checkAnalyticsCache() {
 const handlers={},matched=[],cached={label:'cached'};
 let installed;
 const store={match:async key=>{matched.push(key);return cached},addAll:async requests=>{installed=requests}};
 vm.runInNewContext(fs.readFileSync(path.join(site,'sw.js'),'utf8'),{
   URL,Request,location:{origin:'https://workbenchcad.github.io'},self:{registration:{scope:'https://workbenchcad.github.io/'},addEventListener:(k,f)=>{handlers[k]=f}},
   caches:{open:async()=>store},fetch:async()=>{throw Error('offline')},Response
 });
 let installation;
 handlers.install({waitUntil:p=>{installation=p}});
 await installation;
 assert.ok(installed.every(r=>r.cache==='reload'));
 for(const route of ['/','/index.html'])assert.ok(installed.some(r=>new URL(r.url).pathname===route));
 assert.ok(installed.some(r=>r.url.endsWith('/analytics-client.js?v=10')));
 function request(url){let promise;handlers.fetch({request:{url,method:'GET'},respondWith:p=>{promise=p}});return promise}
 assert.equal(await request('https://workbenchcad.github.io/?wb_analytics_debug=1'),cached);
 assert.equal(await request('https://workbenchcad.github.io/analytics-client.js?v=10'),cached);
 assert.equal(await request('https://workbenchcad.github.io/analytics-client.js?v=6'),undefined);
 assert.equal(await request('https://workbenchcad.github.io/course-app.js'),cached);
 assert.deepEqual(matched,['/','/analytics-client.js?v=10','/course-app.js']);
 assert.equal(request('https://www.googletagmanager.com/gtag/js'),undefined);
}
checkAnalyticsCache().then(()=>console.log('Versioned consent client and offline shell checks passed')).catch(error=>{console.error(error);process.exitCode=1});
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
  assert.match(wbSettings(),/System/);assert.match(wbSettings(),/wb-cookie-slot/);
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
  const answers=Object.fromEntries(PLACEMENT.map(([,q],i)=>['q'+i,String(q.answer)]));const out={innerHTML:''};placementSubmit({querySelector:()=>out},answers);assert.ok(out.innerHTML.includes('12 / 12 correct'));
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
