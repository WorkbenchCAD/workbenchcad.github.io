const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '../Upload_1');
const elements = new Map();
const storage = new Map();
const context = vm.createContext({
  window: {addEventListener() {}},
  document: {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, {style: {}, classList: {remove() {}}, setAttribute() {}});
      return elements.get(selector);
    },
    addEventListener() {},
    documentElement: {dataset: {}},
  },
  localStorage: {
    setItem(key, value) { storage.set(key, value); },
    getItem(key) { return storage.get(key) ?? null; },
  },
  location: {hash: ''},
  confirm: () => true,
  console, assert, setTimeout: () => 0, clearTimeout() {},
});
for (const file of ['data.js', 'lessons.js', 'v2.js', 'app.js']) {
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
  assert.equal(allLessons.length, 40);
  assert.equal(library.length, 102);
  assert.equal(examDefs.length, 10);
  assert.equal(validState(defaults()).version, 1);
  assert.throws(() => validState({...defaults(), version: 2}));
  assert.throws(() => validState({...defaults(), records: {B01: {status:'passed', actual:'NaN'}}}));
  const original = {...defaults(), lessons: {L01: true}, notes: [{id:'n1', title:'Private practice', body:'Notes', date:'2026-12-21', done:false}]};
  assert.equal(validState(JSON.parse(JSON.stringify(original))).notes[0].body, 'Notes');
  const e = library[0];
  state.records[e.id] = {status:'passed', actual:'', minutes:10};
  assert.equal(verified(e), false);
  state.records[e.id].actual = String(target(e));
  assert.equal(verified(e), true);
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
    if (model.title.startsWith('Linked modular rail')) assert.ok(drawing(model).includes('>F1/F2<'), model.id);
  }
  render = () => {};
  go = () => {};
  for (const ex of examDefs) {
    const qs = questions(ex);
    assert.equal(qs.length, 8);
    for (const q of qs) assert.ok(Number.isFinite(q.answer));
    state.active = {exam:ex.id, start:Date.now(), end:Date.now()+ex.minutes*60000, index:0, tol:1, answers:Object.fromEntries(qs.map((q,i)=>[i,String(q.options ? q.answer : q.answer + (i%2 ? -1 : 1)*Math.max(.01,Math.abs(q.answer)/100))]))};
    assert.equal(validState(state).active.exam, ex.id);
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
console.log('Backup, local storage, routes, 40 lesson links, 162 drawing schedules and tolerance boundaries, 10 exams and timer regression checks passed');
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
