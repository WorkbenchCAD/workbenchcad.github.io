'use strict';
const $=s=>document.querySelector(s),main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localDay=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'), date=()=>localDay(new Date());
const defaults=()=>({version:1,theme:'light',workspace:wbEmpty(),lessons:{},records:{},projectChecks:{},studioChecks:{},academy:academyEmpty(),canvas:[],sessions:[],attempts:[],active:null,notes:[],mistakes:[],planner:[],custom:[],flash:{},quiz:{},tol:1});
const KEY='workbench-cad-v1';
function validState(d){
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const fail=k=>{throw Error('Invalid '+k+' in backup')};
 const str=(v,k,max=10000)=>{if(typeof v!=='string'||v.length>max)fail(k);return v};
 const number=(v,k,min,max)=>{if((typeof v!=='number'&&typeof v!=='string')||String(v).trim()===''||!Number.isFinite(Number(v))||Number(v)<min||Number(v)>max)fail(k);return Number(v)};
 const id=v=>{if(typeof v!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(v))fail('ID');return v};
 if(!obj(d)||d.version!==1)fail('version');
 const result=defaults();
 for(const k of ['canvas','sessions','attempts','notes','mistakes','planner','custom'])if(!Array.isArray(d[k])||d[k].length>10000||d[k].some(x=>!obj(x)))fail(k);
 for(const k of ['lessons','records','flash'])if(!obj(d[k])||Object.keys(d[k]).length>10000)fail(k);
 result.theme=['dark','system'].includes(d.theme)?d.theme:'light';
 result.workspace=wbRestore(d.workspace);
 result.tol=number(d.tol??1,'tolerance',.01,5);
 for(const key of Object.keys(d.lessons))if(/^L(?:0[1-9]|[1-3][0-9]|40)$/.test(key)){if(typeof d.lessons[key]!=='boolean')fail('lesson');result.lessons[key]=d.lessons[key]}
 for(const key of COURSE_COMPAT.models)if(Object.hasOwn(d.records,key)){
  const r=d.records[key];if(!obj(r)||!['not-started','in-progress','needs-work','passed'].includes(r.status))fail('model record');
  if(r.actual!==''&&r.actual!=null)number(r.actual,'actual',-1e12,1e12);
  if(r.minutes!==''&&r.minutes!=null)number(r.minutes,'minutes',0,10000);
  result.records[key]={status:r.status,actual:r.actual??'',minutes:r.minutes??'',note:str(r.note??'','model note')};
 }
 for(const t of COURSE_COMPAT.terms)if(Object.hasOwn(d.flash,t)){if(!['known','review'].includes(d.flash[t]))fail('flashcard');result.flash[t]=d.flash[t]}
 for(const k of ['canvas','sessions','notes','mistakes','planner','custom'])result[k]=d[k].map(x=>{
  const r={id:id(x.id),title:str(x.title,'title'),date:str(x.date??'','date',100),body:str(x.body??'','body'),done:x.done===true};
  if(['canvas','sessions','planner','custom'].includes(k))r.minutes=number(x.minutes,'minutes',0,10000);
  if(k==='canvas')r.percent=number(x.percent,'percent',0,100);
  if(k==='planner'){if(typeof x.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.day)||!Number.isFinite(Date.parse(x.day))||new Date(x.day).toISOString().slice(0,10)!==x.day)fail('planner day');r.day=x.day}
  if(k==='custom'){r.topic=str(x.topic,'topic');if(!['Planned','In progress','Completed'].includes(x.status))fail('custom status');r.status=x.status}
  return r;
 });
 for(const k of ['canvas','sessions','notes','mistakes','planner','custom','attempts'])if(new Set(d[k].map(x=>x.id)).size!==d[k].length)fail('duplicate '+k+' ID');
 result.attempts=d.attempts.map(a=>{
  const ex=COURSE_COMPAT.exams.find(e=>e.id===a.exam);if(!ex||!Array.isArray(a.results)||a.results.length!==ex.options.length)fail('attempt');
  const rs=a.results.map(r=>{if(!obj(r)||typeof r.correct!=='boolean')fail('attempt result');const item={topic:str(r.topic??'','topic'),prompt:str(r.prompt??'','prompt'),correct:r.correct,actual:str(r.actual,'answer'),expected:str(r.expected??'','expected'),explanation:str(r.explanation??'','explanation')};if(r.model!==undefined)item.model=id(r.model);return item});
  return {id:id(a.id),exam:ex.id,level:ex.level,date:str(a.date,'date',100),score:Math.round(rs.filter(r=>r.correct).length/rs.length*100),results:rs,tol:number(a.tol,'attempt tolerance',.01,5),reason:str(a.reason,'reason',100),minutes:number(a.minutes,'attempt minutes',0,ex.minutes)};
 });
 if(d.active){
  const a=d.active,ex=COURSE_COMPAT.exams.find(e=>e.id===a.exam);if(!obj(a)||!ex||!obj(a.answers)||!Number.isInteger(a.index)||a.index<0||a.index>=ex.options.length)fail('active exam');
  const start=number(a.start,'exam start',0,8640000000000000),end=number(a.end,'exam end',start,start+ex.minutes*60000);
  const answers={};for(const [k,v] of Object.entries(a.answers)){if(!/^(0|[1-9]\d*)$/.test(k)||Number(k)>=ex.options.length)fail('answer index');if(v!==''){const count=ex.options[Number(k)];const n=number(v,'answer',-1e12,1e12);if(count&&(!Number.isInteger(n)||n<0||n>=count))fail('concept answer');}answers[k]=String(v)}
  result.active={exam:ex.id,start,end,index:a.index,tol:number(a.tol,'exam tolerance',.01,5),answers};
 }
 if(d.quiz!==undefined){if(!obj(d.quiz)||Object.keys(d.quiz).length>80)fail('quiz');for(const [key,value] of Object.entries(d.quiz)){if(!/^(D)?L(?:0[1-9]|[1-3][0-9]|40)$/.test(key)||!Number.isInteger(value)||value<0||value>2)fail('quiz answer');result.quiz[key]=value}}
 if(d.projectChecks!==undefined){if(!obj(d.projectChecks)||Object.keys(d.projectChecks).length>19)fail('project checks');for(const [key,value] of Object.entries(d.projectChecks)){if(!/^(?:P0[1-9]:[AB]|P10:A)$/.test(key)||value!==true)fail('project check');result.projectChecks[key]=true}}
 if(d.studioChecks!==undefined){if(!obj(d.studioChecks)||Object.keys(d.studioChecks).length>14)fail('studio checks');for(const [key,value] of Object.entries(d.studioChecks)){if(!/^S(?:0[1-9]|1[0-4])$/.test(key)||value!==true)fail('studio check');result.studioChecks[key]=true}}
 result.academy=academyRestore(d.academy);
 return result;
}
let state=defaults(),storageBlocked=false,recoveryRaw=null,route='home',searchText='';
// Compare the exact bytes read at startup, including older v1 backups.
let storedSnapshot=null;
const staleMessage='Progress changed in another tab. Copy any unsaved notes, then reload before saving.';
function writeProgress(next){
 if(localStorage.getItem(KEY)!==storedSnapshot){
  toast(staleMessage);
  return false;
 }
 const raw=JSON.stringify(next);
 localStorage.setItem(KEY,raw);
 storedSnapshot=raw;
 return true;
}
function save(){
 if(storageBlocked){toast('Stored data needs recovery. Export the original backup or import a valid backup before saving.');return false}
 try{validState(state);return writeProgress(state)}
 catch(e){toast('Could not save. Export your progress before closing.');return false}
}
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').style.display='none',3400)}

const NAV=[['Learn','home','⌂','Home'],['Learn','learn','▤','Curriculum'],['Learn','placement','◉','Placement check'],['Learn','dashboard','▥','My progress'],['Learn','search','⌕','Search'],['Learn','bookmarks','☆','Bookmarks'],['Learn','review','↺','Review practice'],['Resources','crosswalk','⇄','CAD tool reference'],['Resources','glossary','Aa','CAD glossary'],['Resources','calculator','∑','Calculator'],['Workbench','settings','⚙','Settings'],['Workbench','mission','ⓘ','Workbench’s mission'],['Workbench','faq','?','FAQs']];
function nav(){let group='';let parent=/^(concept|unit|unitcheck|project):/.test(route)?'learn':route;
 $('#nav').innerHTML=NAV.map(([g,k,icon,label])=>{let pre=g!==group?'<div class="navlabel">'+g+'</div>':'';group=g;return pre+'<button data-go="'+k+'" class="'+(parent===k?'active':'')+'" '+(parent===k?'aria-current="page"':'')+'><span class="navicon" aria-hidden="true">'+icon+'</span>'+label+'</button>'}).join('');
 $('#crumb').textContent=NAV.find(n=>n[1]===parent)?.[3]||'Workbench';
}

function safeRoute(){
 try{const r=decodeURIComponent(location.hash.slice(1))||'home';
 if(r==='privacy')return 'settings';if(r==='sources')return 'mission';if(r==='updates')return r;
 if(NAV.some(n=>n[1]===r)||ACADEMY_LESSONS.some(l=>r==='concept:'+l.id)||ACADEMY.some(u=>r==='unit:'+u.id||r==='unitcheck:'+u.id)||COURSE_APPLICATIONS.some(p=>r==='project:'+p.id))return r;
 // Old hash routes lead to the unified curriculum, never a duplicate page.
 if(/^(?:practice|projects|curriculum|studio|visual|advanced|exercises|exams|lesson|exercise|exam|diagnostic|onboarding)(?::|$)/.test(r))return 'learn';
 return 'home'}catch{return 'home'}
}
function go(r){location.hash=r;if(route===r)render()}
function closeMenu(focus=false){$('.sidebar').classList.remove('open');document.body.classList.remove('menu-open');$('.workspace').inert=false;$('#menu').setAttribute('aria-expanded','false');if(focus)$('#menu').focus()}
window.addEventListener('hashchange',()=>{route=safeRoute();closeMenu();render();window.scrollTo(0,0);main.focus({preventScroll:true})});

function render(){nav();let [r,id]=route.split(':');if(r==='concept')wbRemember(id);let f={home:academyHome,learn:academyLearn,concept:()=>academyLessonPage(id),unit:()=>academyUnitPage(id),unitcheck:()=>academyUnitCheck(id),project:()=>academyProjectPage(id),placement:academyPlacement,crosswalk:toolCrosswalk,mission:wbMission,settings:wbSettings,faq:wbFaq,updates:wbUpdates,bookmarks:wbBookmarks,review:wbReview,calculator:wbCalculator,glossary:wbGlossary,dashboard:academyProgress,search:academySearch}[r]||academyHome;main.innerHTML=(storageBlocked?'<div class="hint" role="alert"><strong>Saved progress needs recovery.</strong> Export the original backup and import a valid copy before saving new work.</div>':'')+f()}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(b?.dataset.placementAction){placementAction(b.closest('form[data-form=placement]'),b.dataset.placementAction);return}if(b?.dataset.section){const target=document.getElementById(b.dataset.section);if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}return}if(b?.dataset.orbit){wbOrbitUpdate(b.dataset.orbit);return}if(b?.dataset.wb){wbAction(b);return}if(b?.dataset.go){go(b.dataset.go);closeMenu()}});
document.addEventListener('input',e=>{let t=e.target;if(t.form?.dataset.form==='placement'){placementUpdateCount(t.form,Object.fromEntries(new FormData(t.form)));return}if(t.matches('[data-academy-demo]')){academyInput(t);return}if(t.id==='global-search'){searchText=t.value;let p=t.selectionStart;render();let q=$('#global-search');q.focus();try{q.setSelectionRange(p,p)}catch{}}});
document.addEventListener('submit',e=>{let f=e.target;if(!f.dataset.form)return;e.preventDefault();let d=Object.fromEntries(new FormData(f));if(f.dataset.form==='academy-check')academySubmit(f,d);else if(f.dataset.form==='project-check')applicationSubmit(f,d);else if(f.dataset.form==='project-prediction')applicationPrediction(f,d);else if(f.dataset.form==='placement')placementAdvance(f,d);else if(f.dataset.form==='starter-check')academyStarterSubmit(f,d);else if(f.dataset.form==='wb-review')wbReviewSubmit(f,d);else if(f.dataset.form==='wb-calc')wbCalcSubmit(f,d);else if(f.dataset.form==='wb-convert'){let n=wbConvert(d);f.querySelector('.academy-result').textContent=n===null?'Enter a finite value.':'Result: '+wbFormat(n)+' '+d.mode.split('-')[1].replace('3','³')}});
document.addEventListener('change',e=>{let key=e.target.dataset?.wbPref,v=e.target.value;if(!key)return;if(key==='theme'){const old=state.theme;state.theme=v;if(!save())state.theme=old;wbApplyTheme()}else wbCommit(w=>{w[key]=v});render()});
if(typeof window.matchMedia==='function')window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',wbApplyTheme);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target?.matches?.('input,textarea,select,[contenteditable]')){e.preventDefault();go('search');setTimeout(()=>$('#global-search')?.focus(),50)}if(e.key==='Escape'&&$('.sidebar').classList.contains('open'))closeMenu(true)});
$('#menu').onclick=()=>{let open=$('.sidebar').classList.toggle('open');document.body.classList.toggle('menu-open',open);$('.workspace').inert=open;$('#menu').setAttribute('aria-expanded',String(!!open));if(open)$('#nav button')?.focus()};
$('#menu-backdrop').onclick=()=>closeMenu(true);
$('#menu-close').onclick=()=>closeMenu(true);
window.addEventListener('resize',()=>{if(window.innerWidth>900&&$('.sidebar').classList.contains('open'))closeMenu()});
$('#skip').onclick=e=>{e.preventDefault();main.focus()};
$('#import-button').onclick=()=>$('#import').click();
$('#export').onclick=()=>{if(storageBlocked&&recoveryRaw===null){toast('Original data is inaccessible. Browser storage may be disabled.');return}let blob=new Blob([storageBlocked?recoveryRaw:JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='workbench-'+(storageBlocked?'recovery':'progress')+'-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Export prepared. Keep it private.')};
$('#import').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>10*1024*1024)throw Error('Backup exceeds 10 MB');let d=validState(JSON.parse(await f.text()));if(!confirm('Replace current local learning data with this backup? Export first if needed.'))return;if(!writeProgress(d))return;state=d;storageBlocked=false;recoveryRaw=null;wbApplyTheme();render();toast('Backup imported.')}catch(err){toast('Import failed: '+err.message)}finally{e.target.value=''}};
try{storedSnapshot=recoveryRaw=localStorage.getItem(KEY);if(recoveryRaw)state=validState(JSON.parse(recoveryRaw));recoveryRaw=null}catch(e){storageBlocked=true;setTimeout(()=>toast('Could not load prior progress. Export original data before importing a valid backup.'),500)}
wbApplyTheme();
route=safeRoute();render();
document.addEventListener('pointerdown',wbOrbitPointerDown);document.addEventListener('pointermove',wbOrbitPointerMove);document.addEventListener('pointerup',wbOrbitPointerEnd);document.addEventListener('pointercancel',wbOrbitPointerEnd);document.addEventListener('lostpointercapture',wbOrbitPointerEnd);
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator&&typeof isSecureContext!=='undefined'&&isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>{});
