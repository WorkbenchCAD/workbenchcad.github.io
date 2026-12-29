const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '../Upload_1');
const elements = new Map();
const storage = new Map();
const handlers = new Map();
const context = vm.createContext({
  window: {addEventListener() {}},
  document: {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, {style: {}, classList: {remove() {}}, setAttribute() {}});
      return elements.get(selector);
    },
    addEventListener(type,fn) { handlers.set(type,fn); },
    documentElement: {dataset: {}},
  },
  localStorage: {
    setItem(key, value) { storage.set(key, value); },
    getItem(key) { return storage.get(key) ?? null; },
  },
  location: {hash: ''},
  FormData: class { constructor(form){ return Object.entries(form.values); } },
  confirm: () => true,
  console, assert, setTimeout: () => 0, clearTimeout() {},
});
for (const file of ['data.js', 'lessons.js', 'visual.js', 'v2.js', 'advanced-data.js', 'assembly-data.js', 'assembly.js', 'advanced.js', 'engineering-views-1.js', 'engineering-views-2.js', 'engineering-views-3.js', 'engineering-views-4.js', 'engineering-views-5.js', 'engineering-views-6.js', 'engineering.js', 'project-geometry-1.js', 'project-geometry-2.js', 'project-geometry-3.js', 'project-capstone-data.js', 'project-course.js', 'skills-studio.js', 'academy-data.js', 'academy-visuals.js', 'academy.js', 'workspace-tools.js', 'app.js']) {
  let code = fs.readFileSync(path.join(root, file), 'utf8');
  if (file === 'app.js') code = code.split('try{recoveryRaw=localStorage.getItem(KEY)')[0];
  vm.runInContext(code, context, {filename: file});
}
for (const [id, guide] of Object.entries(context.window.LESSON_GUIDES)) {
  const page = fs.readFileSync(path.join(root, 'learn', id.toLowerCase(), 'index.html'), 'utf8');
  const decoded = page.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  for (const text of [guide[0], ...guide[1].split('|'), guide[2]]) {
    assert.ok(decoded.includes(text), `Static lesson ${id} differs from the app`);
  }
  for (const modelId of guide[7].split(' ')) {
    assert.ok(page.includes(`/models/${modelId.toLowerCase()}/`), `${id} missing ${modelId}`);
  }
}
vm.runInContext(`
  assert.equal(KEY, 'workbench-cad-v1');
  assert.equal(STUDIO.length,14);assert.equal(new Set(STUDIO.map(c=>c.id)).size,14);
  assert.match(studioPage(), /Skills studio/);
  assert.match(home(), /go:studio/);
  assert.match(dashboard(), /Skills studio/);
  assert.match(lessonPage('L01'), /#studio:S01/);
  for(const c of STUDIO){
    location.hash='#studio:'+c.id;assert.equal(safeRoute(),'studio:'+c.id);
    assert.ok(c.lessons.every(id=>allLessons.some(l=>l.id===id)));
    assert.ok(projectById(c.project));assert.match(studioPage(c.id),/Check responses/);
    for(const [j,q] of c.questions.entries())if(q[0]==='choice')assert.equal(new Set(studioOptionOrder(c,q,j).map(x=>x.k)).size,q[2].length);
    const v=Object.fromEntries(c.questions.map((q,j)=>['q'+j,q[0]==='choice'?q[3]:studioTarget(c,q)]));
    assert.ok(studioGrade(c,v).every(Boolean));
    for(const [j,q] of c.questions.entries()){assert.equal(studioGrade(c,{...v,['q'+j]:''})[j],null);assert.equal(studioGrade(c,{...v,['q'+j]:q[0]==='choice'?(q[3]+1)%q[2].length:studioTarget(c,q)+10000})[j],false);}
  }
  location.hash='#studio:S15';assert.equal(safeRoute(),'home');location.hash='';
  const old=defaults();delete old.studioChecks;assert.equal(Object.keys(validState(old).studioChecks).length,0);
  assert.equal(validState({...old,studioChecks:{S01:true}}).studioChecks.S01,true);
  assert.throws(()=>validState({...old,studioChecks:{S99:true}}));
  console.log('14 skills studios, 42 answer checks, routes, references and backup compatibility passed');
  assert.equal(COURSE_PROJECTS.length,10);
  assert.equal(new Set(COURSE_PROJECTS.map(p=>p.id)).size,10);
  assert.match(home(), /#projects|go:projects/);
  assert.match(projectCatalog(), /10 projects checked/);
  assert.match(dashboard(), /Project course progress/);
  assert.match(lessonPage('L01'), /#project:P01/);
  for(const p of COURSE_PROJECTS){
    location.hash='#project:'+p.id;assert.equal(safeRoute(),'project:'+p.id);
    assert.match(projectPage(p.id), /Download .*sheet|Download drawing/);
    assert.ok(p.lessons.every(id=>allLessons.some(l=>l.id===id)));
    if(p.id==='P10')continue;
    assert.equal(projectData(p.id).states.length,2);
    for(const [i,d] of projectData(p.id).states.entries()){
      const v={mass:d.mass,centroid:d.centroid[projectAxis(p.id)],dimension:d.measurement};
      assert.ok(d.mass>0&&d.volume>0&&Number.isFinite(d.measurement));
      assert.equal(d.measurement,p.measure[i+1]);
      assert.deepEqual(projectGrade(p.id,i?'B':'A',v),[true,true,true]);
      assert.deepEqual(projectGrade(p.id,i?'B':'A',{...v,dimension:d.measurement+1}),[true,true,false]);
      assert.equal(projectGrade(p.id,'A',{...v,mass:''}),null);
    }
  }
  assert.equal(Object.values(window.PROJECT_GEOMETRY).flatMap(p=>p.states).filter(s=>s.analyticVolume!==null).length,10);
  const cap=window.PROJECT_CAPSTONE;
  assert.equal(cap.poses.length,7);
  assert.ok(cap.poses.filter(p=>Math.abs(p.angle)<=65).every(p=>p.overlap<.0001));
  assert.ok(cap.poses.filter(p=>Math.abs(p.angle)>65).every(p=>p.overlap>0));
  assert.deepEqual(capstoneGrade({mass:cap.mass,centroid:cap.poses.find(p=>p.angle===0).centroidZ,overlap:cap.poses.find(p=>p.angle===160).overlap,dof:1}),[true,true,true,true]);
  location.hash='#project:P11';assert.equal(safeRoute(),'home');
  location.hash='#projects';assert.equal(safeRoute(),'projects');location.hash='';
  console.log('Ten project routes, 18 measurement keys, hints, lesson links and capstone pose checks passed');

  assert.match(home(), /Start from zero/);
  assert.equal(studyOrder().length,40);
  assert.equal(new Set(studyOrder().map(l=>l.id)).size,40);
  assert.equal(studyOrder()[0].id,'L01');
  assert.equal(studyOrder()[1].id,'L25');
  assert.equal(studyOrder().at(-1).id,'L40');
  assert.match(onboarding(), /Make your first sketch/);
  assert.match(lessonPage('L01'), /go:lesson:L25/);
  assert.match(lessonPage('L21'), /#advanced:WB-A05/);
  assert.match(home(), /Try visual lab/);
  for(const demo of VISUALS){location.hash='#visual:'+demo.id;assert.equal(safeRoute(),'visual:'+demo.id);assert.match(visualPage(demo.id),/Check prediction/);for(const lesson of demo.lessons)assert.ok(lessonPage(lesson).includes('#visual:'+demo.id));}
  location.hash='#visual:invalid';assert.equal(safeRoute(),'home');
  location.hash='#visual';assert.equal(safeRoute(),'visual');
  location.hash='#advanced:WB-A05'; assert.equal(safeRoute(),'advanced:WB-A05');location.hash='';
  for (const l of studyOrder()){
    const out=lessonPage(l.id);
    assert.equal(window.CAD_STUDY[l.id].length,4);
    assert.ok(window.CAD_STUDY[l.id].every(t=>t.length>75));
    assert.equal(window.CAD_TOOLS.filter(r=>r[1].split(' ').includes(l.id)).length,1);
    for(const re of [/Hands-on build/,/Check your result/,/Troubleshoot common problems/,/Autodesk Fusion/,/Onshape/,/FreeCAD/,/SOLIDWORKS/])assert.match(out,re);
  }
  assert.match(curriculum(), /Jump to a learning path/);
  assert.match(lessonPage('L01'), /aria-pressed="false"/);
  assert.match(exercise('B01'), /id="model-feedback" role="status" aria-live="polite"/);
  assert.match(exercise('B01'), /aria-describedby="answer-help"/);

  assert.equal(allLessons.length, 40);
  assert.equal(library.length, 102);
  assert.equal(examDefs.length, 10);
  assert.equal(validState(defaults()).version, 1);
  assert.throws(() => validState({...defaults(), version: 2}));
  assert.throws(() => validState({...defaults(), records: {B01: {status:'passed', actual:'NaN'}}}));
  const original = {...defaults(), lessons: {L01: true}, notes: [{id:'n1', title:'Private practice', body:'Notes', date:'2026-12-21', done:false}]};
  assert.equal(validState(JSON.parse(JSON.stringify(original))).notes[0].body, 'Notes');
  const practice = diagnostic('1');
  assert.equal(practice.match(/<summary>/g).length, 5);
  // Skip the negative-X pocket: the positive-X cut removes positive moment.
  for (const [r, depth, mass, x, z] of [[4,6,99.345,-0.131,5.926],[5,8,96.698,-0.281,5.895]]) {
    const full=Math.PI*40*25*12, cut=Math.PI*r*r*depth, volume=full-3*cut;
    assert.ok(Math.abs(volume*.0027-mass)<.0005);
    assert.ok(Math.abs(-16*cut/volume-x)<.0005);
    assert.ok(Math.abs((full*6-3*cut*(12-depth/2))/volume-z)<.0005);
    assert.ok(practice.includes('('+String(x).replace('-','−')+', 0, '+z+') mm'));
  }
  for (const id of ['L01', 'L09', 'L15', 'L10', 'L13']) {
    assert.ok(practice.includes('go:lesson:' + id), id);
    assert.ok(allLessons.some(lesson => lesson.id === id), id);
  }
  const e = library[0];
  state.records[e.id] = {status:'passed', actual:'', minutes:10};
  assert.equal(verified(e), false);
  state.records[e.id].actual = String(target(e));
  assert.equal(verified(e), true);
  // Answer submission requires only a valid numeric value; preserve legacy records.
  const prior = {status:'passed',actual:'1',minutes:19,note:'Synthetic historical note'};
  assert.equal(modelAnswer(e, '', prior), null);
  assert.equal(modelAnswer(e, 'Infinity', prior), null);
  assert.equal(modelAnswer(e, 'abc', prior), null);
  assert.equal(modelAnswer(e, '1e13', prior), null);
  const entered = modelAnswer(e, String(target(e)), prior);
  assert.equal(entered.status, 'passed');
  assert.equal(entered.minutes, 19);
  assert.equal(entered.note, prior.note);
  assert.equal(modelAnswer(e, String(target(e)+1000000), prior).status, 'needs-work');
  state.records[e.id] = modelAnswer(e, String(target(e)), {});
  assert.equal(state.records[e.id].minutes, '');
  assert.equal(verified(e), true, 'Correct answers need no reported time');
  assert.equal(validState(state).records[e.id].actual, String(target(e)));
  for (const model of library) {
    const a = answerSpec(model), html = exercise(model.id);
    assert.equal(a.unit, model.question === 'comX' ? 'mm' : 'g');
    assert.match(html, /Tools → Evaluate → Mass Properties/);
    assert.match(html, /name="actual" required/);
    assert.doesNotMatch(html, /name="minutes"|name="status"|name="note"/);
    assert.equal(modelAnswer(model,String(target(model)),{}).status,'passed');
  }
  for(const html of [dashboard(),planner(),log()]) assert.doesNotMatch(html,/name="minutes"|Study hours/);
  toolTab='custom';
  assert.doesNotMatch(toolsPage(),/name="minutes"/);
  toolTab='terms';
  const boundary = library.find(e => e.id === 'B03');
  state.records[boundary.id] = {status:'passed', actual:String(target(boundary)*1.01), minutes:10};
  assert.equal(verified(boundary), true);
  assert.match(attemptFeedback(boundary, state.records[boundary.id]), /Within practice accuracy tolerance/);
  state.records[boundary.id].actual = String(target(boundary)*1.01+.000001);
  assert.equal(verified(boundary), false);
  assert.match(attemptFeedback(boundary, state.records[boundary.id]), /Outside practice accuracy tolerance/);
  assert.equal(save(), true);
  assert.equal(JSON.parse(localStorage.getItem(KEY)).records[e.id].status, 'passed');
  location.hash = '#exercise:B01';
  assert.equal(safeRoute(), 'exercise:B01');
  location.hash = '#%';
  assert.equal(safeRoute(), 'home');
  for (const l of allLessons) {
    const guide = GUIDE[l.id];
    assert.equal(guide.length, 8, l.id);
    assert.equal(guide[4].split('|').length, 3, l.id);
    assert.ok(Number.isInteger(guide[5]) && guide[5] >= 0 && guide[5] < 3, l.id);
    for (const id of guide[7].split(' ')) assert.ok(library.some(e => e.id === id), id);
  }
  for (const [expected, percent] of [[0, 1], [-32.4567, 1], [52.5312, .01], [96.876, 1]]) {
    const allowed = Math.max(.01, Math.abs(expected) * percent / 100);
    for (const sign of [-1, 1]) {
      assert.ok(withinTolerance(expected + sign * allowed, expected, percent));
      assert.equal(withinTolerance(expected + sign * (allowed + .000001), expected, percent), false);
    }
  }
  assert.equal(withinTolerance(NaN, 0, 1), false);
  for (const model of E) {
    const expected = target(model);
    for (const percent of [.01, 1, 5]) {
      const allowed = Math.max(.01, Math.abs(expected) * percent / 100);
      for (const sign of [-1, 1]) {
        assert.ok(withinTolerance(expected + sign * allowed, expected, percent), model.id);
        assert.equal(withinTolerance(expected + sign * (allowed + .000001), expected, percent), false, model.id);
      }
    }
    assert.match(drawing(model), /<svg/);
    assert.match(schedule(model), /<table/);
    assert.doesNotMatch(drawing(model), /NaN|Infinity/);
    if (model.title.startsWith('Linked modular rail')) assert.match(drawing(model), /10X Ø[0-9.]+ THRU BASE/);
  }
  render = () => {};
  go = () => {};
  for (const ex of examDefs) {
    const qs = questions(ex);
    assert.equal(qs.length, 8);
    for (const q of qs) assert.ok(Number.isFinite(q.answer));
    const start = Date.now();
    state.active = {exam:ex.id, start, end:start+ex.minutes*60000, index:0, tol:1, answers:Object.fromEntries(qs.map((q,i)=>[i,String(q.options ? q.answer : q.answer + (i%2 ? -1 : 1)*Math.max(.01,Math.abs(q.answer)/100))]))};
    assert.equal(validState(state).active.exam, ex.id);
    const examHtml = exam(ex.id);
    assert.match(examHtml,/class="current" aria-label="Question 1, answered" aria-current="step"/);
    assert.ok(examHtml.includes('<button disabled>← Previous</button>'));
    for (const [index,q] of qs.entries()) {
      state.active.index=index;
      const page=exam(ex.id);
      assert.match(page,/id="exam-question" tabindex="-1"/);
      if(q.model) { assert.ok(page.includes('Your answer ('+q.unit+')')); assert.ok(page.includes('data-answer="'+index+'" type="number"')); }
    }
    scoreExam('submitted');
    assert.equal(state.attempts[0].score, 100);
    assert.equal(state.active, null);
  }
  const ex = examDefs[0];
  state.active = {exam:ex.id, start:Date.now()-60000, end:Date.now()-1, index:0,tol:1,answers:{}};
  tick();
  assert.equal(state.attempts[0].score, 0);
  assert.equal(state.attempts[0].reason, 'expired');
  assert.equal(validState(JSON.parse(JSON.stringify(state))).attempts.length, 11);
`, context);
// Exercise the registered handler with synthetic form entries, not just the pure helper.
const modelTarget = vm.runInContext("String(target(library.find(e=>e.id==='B01')))", context);
vm.runInContext("state.records.B01={status:'needs-work',actual:'0',minutes:12,note:'Synthetic previous note'}",context);
const form = {dataset:{form:'model',id:'B01'},values:{actual:modelTarget}};
handlers.get('submit')({target:form,preventDefault(){}});
assert.equal(vm.runInContext("state.records.B01.status",context),'passed');
assert.equal(vm.runInContext("state.records.B01.minutes",context),12);
assert.equal(vm.runInContext("state.records.B01.note",context),'Synthetic previous note');
assert.match(elements.get('#model-feedback').innerHTML,/Correct/);
form.values.actual='0';
handlers.get('submit')({target:form,preventDefault(){}});
assert.equal(vm.runInContext("state.records.B01.status",context),'needs-work');
assert.match(elements.get('#model-feedback').innerHTML,/Try again/);
form.values.actual=modelTarget;
context.localStorage.setItem=()=>{throw Error('Synthetic quota failure')};
handlers.get('submit')({target:form,preventDefault(){}});
assert.equal(vm.runInContext("state.records.B01.actual",context),'0','Failed submission must preserve prior record');
context.localStorage.setItem=(k,v)=>storage.set(k,v);
console.log('Single-field submission handler, repeat attempts, historical retention and failed-write rollback passed');

const skillFields=new Map(),skill={dataset:{form:'studio-check',id:'S01'},values:vm.runInContext("Object.fromEntries(STUDIO[0].questions.map((q,j)=>['q'+j,q[3]]))",context),querySelector(k){if(!skillFields.has(k))skillFields.set(k,{});return skillFields.get(k)}};
handlers.get('submit')({target:skill,preventDefault(){}});
assert.match(skillFields.get('.studio-status').textContent,/Saved locally/);
assert.equal(vm.runInContext('state.studioChecks.S01',context),true);
skill.dataset.id='S04';skill.values=vm.runInContext("Object.fromEntries(STUDIO[3].questions.map((q,j)=>['q'+j,q[3]]))",context);
context.localStorage.setItem=()=>{throw Error('Synthetic quota failure')};
handlers.get('submit')({target:skill,preventDefault(){}});
assert.equal(vm.runInContext('state.studioChecks.S04',context),undefined);
assert.match(skillFields.get('.studio-status').textContent,/Not saved/);
context.localStorage.setItem=(k,v)=>storage.set(k,v);
console.log('Studio submit, local progress and failed-write rollback passed');

console.log('Backup, local storage, routes, 40 lesson links, 162 drawing schedules and tolerance boundaries, 10 exams and timer regression checks passed');
vm.runInContext(`{
  assert.equal(ACADEMY.length,6);
  assert.equal(ACADEMY_LESSONS.length,40);
  const allAcademyQuestions=ACADEMY_LESSONS.flatMap(l=>[...l.practice,l.transfer,l.review]);
  assert.equal(allAcademyQuestions.length,200);
  assert.equal(new Set(allAcademyQuestions.map(q=>q.prompt)).size,200);
  const fixture=(q,i)=>{let k='q'+i;if(q.kind==='multi')return Object.fromEntries([[k+'_confirmed','1'],...q.answer.map(j=>[k+'_'+j,'1'])]);return {[k]:String(q.answer)}};
  for(const l of ACADEMY_LESSONS){
    assert.ok(l.concept.length>100&&l.workflow.length>70&&l.example.length>40&&l.trap.length>35,l.id);
    assert.ok(AD[l.demo],l.id);assert.ok(l.steps.length>=3,l.id);
    location.hash='#concept:'+l.id;assert.equal(safeRoute(),'concept:'+l.id);
    const page=academyLessonPage(l.id);
    assert.match(page,/How to use it in CAD/);assert.match(page,/academy-steps/);assert.match(page,/Transfer check/);assert.match(page,/data-academy-demo/);
    for(const [i,q] of [...l.practice,l.transfer,l.review].entries()){
      assert.equal(academyGrade(q,fixture(q,i),i),true,l.id+q.prompt);
      assert.equal(academyGrade(q,{},i),false);
      if(q.kind==='choice'){assert.ok(q.options[q.answer]);assert.equal(academyGrade(q,{['q'+i]:String((q.answer+1)%q.options.length)},i),false)}
      if(q.kind==='number')assert.equal(academyGrade(q,{['q'+i]:String(q.answer+q.tolerance+1)},i),false);
      if(q.kind==='multi'){let d=fixture(q,i);delete d['q'+i+'_'+q.answer[0]];assert.equal(academyGrade(q,d,i),false)}
    }
  }
  for(const u of ACADEMY){location.hash='#unit:'+u.id;assert.equal(safeRoute(),'unit:'+u.id);location.hash='#unitcheck:'+u.id;assert.equal(safeRoute(),'unitcheck:'+u.id);assert.match(academyUnitCheck(u.id),/unit answers/)}
  for(const [type,[label,min,max,initial]] of Object.entries(AD)){for(let v=min;v<=max;v++){let d=academyDemo(type,v);assert.match(d.svg,/viewBox="0 0 340 215"/);assert.ok(!/NaN|Infinity|undefined/.test(d.svg+d.message),type+v);assert.ok(d.message)}}
  assert.equal(academyDemo('intent',70).message.includes('54 mm'),true);
  assert.equal(academyDemo('mass',3).message.includes('30 g'),true);
  assert.equal(academyDemo('groove',4).message.includes('32 mm'),true);
  assert.equal(academyDemo('interference',22).message.includes('2 mm diametral overlap'),true);
  const old=defaults();delete old.academy;assert.deepEqual(validState(old).academy,academyEmpty());
  const before=state;state=defaults();
  const testLesson=academyLesson('C01'),results={innerHTML:''};
  const fakeForm=(kind,id)=>({dataset:{kind,id},querySelector(){return results}});
  academySubmit(fakeForm('practice','C01'),Object.assign({},...testLesson.practice.map(fixture)));
  assert.equal(state.academy.practice.C01,3);assert.equal(academyStatus(testLesson),'Review');
  academySubmit(fakeForm('transfer','C01'),fixture(testLesson.transfer,0));assert.equal(academyStatus(testLesson),'Checked');
  academySubmit(fakeForm('unit','U1'),Object.assign({},...academyUnit('U1').lessons.map((l,i)=>fixture(l.review,i))));
  assert.equal(Object.keys(state.academy.review).length,4);assert.equal(state.academy.transfer.C02,undefined);
  assert.equal(validState(JSON.parse(JSON.stringify(state))).academy.practice.C01,3);
  assert.throws(()=>academyRestore({practice:{C01:4},transfer:{}}));
  assert.throws(()=>academyRestore({practice:{C01:0},transfer:{C01:'yes'}}));
  assert.match(academyHome(),/Continue learning CAD/);assert.match(academyProgress(),/1 of 40 concepts checked/);
  assert.ok(!academyHome().includes('Practice library'));assert.match(academyLearn(),/Design-intent capstone/);
  state=before;location.hash='';
  console.log('Concept academy: 40 lessons, 200 distinct questions, 34 interactive diagrams, all routes, grading, review and legacy backup passed');
}`, context);

(async () => {
  const prior = storage.get('workbench-cad-v1');
  const replacement = vm.runInContext('JSON.stringify(defaults())', context);
  const input = {target: {files: [{size: replacement.length, text: async () => replacement}], value: 'test'}};
  context.localStorage.setItem = () => { throw new Error('Quota exceeded'); };
  await elements.get('#import').onchange(input);
  assert.equal(storage.get('workbench-cad-v1'), prior);
  assert.equal(vm.runInContext('state.attempts.length', context), 11);
  context.localStorage.setItem = (key, value) => storage.set(key, value);
  await elements.get('#import').onchange(input);
  assert.equal(vm.runInContext('state.attempts.length', context), 0);
  assert.equal(storage.get('workbench-cad-v1'), replacement);
  console.log('Failed and successful imports preserve or replace progress transactionally');
})().catch(error => { console.error(error); process.exitCode = 1; });

// Include Visual Lab coverage in the established quality entry point.
require("./visual_lab.cjs");

require("./engineering_drawings.cjs");
