const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const handlers={};
const c=vm.createContext({document:{addEventListener:(key,fn)=>handlers[key]=fn},heading:()=>'',button:()=>''});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../Upload_1/visual.js'),'utf8'),c);
const run=code=>vm.runInContext(code,c);
const demos=run('VISUALS');
assert.equal(demos.length,9);
let states=0;
for(const d of demos){
 const all=[];for(const [,label,min,max,v] of d.controls){assert.ok(min<=v&&v<=max);assert.ok(label);}
 // Every extreme combination plus initial state.
 for(let mask=0;mask<2**d.controls.length;mask++)all.push(Object.fromEntries(d.controls.map(([key,,min,max],i)=>[key,mask&(1<<i)?max:min])));
 all.push(run('visualDefaults(VISUALS.find(d=>d.id==='+JSON.stringify(d.id)+'))'));
 for(const p of all){
  c.raw=p;c.id=d.id;const result=run('visualCompute(VISUALS.find(d=>d.id===id),raw)');
  assert.ok(result.metrics.every(([,n])=>Number.isFinite(n)));assert.ok(!/NaN|Infinity|undefined/.test(result.svg));assert.ok(result.svg.endsWith('</svg>'));states++;
 }
 assert.ok(run('visualPanel(VISUALS.find(d=>d.id==='+JSON.stringify(d.id)+'))').includes('Check prediction'));
 for(const lesson of d.lessons)assert.ok(run('visualLink('+JSON.stringify(lesson)+')').includes('#visual:'+d.id));
}
function metric(id,p,label){c.id=id;c.raw=p;return run('visualCompute(VISUALS.find(d=>d.id===id),raw).metrics').find(m=>m[0]===label)[1];}
assert.equal(metric('constraints',{size:0,position:0},'Remaining freedoms'),4);
assert.equal(metric('constraints',{size:1,position:0},'Remaining freedoms'),2);
assert.equal(metric('constraints',{size:1,position:1},'Remaining freedoms'),0);
assert.equal(metric('constraints',{x:12,position:1},'Center X'),0);
assert.equal(metric('extrude',{t:24,through:1},'Remaining floor'),0);
assert.equal(metric('extrude',{t:8,depth:24},'Remaining floor'),0);
assert.equal(metric('extrude',{t:20,depth:8,d:16},'Solid volume'),56*40*20-Math.PI*64*8);
assert.equal(metric('intent',{w:84,linked:1},'Center spacing'),64);
assert.equal(metric('intent',{w:48,linked:0},'Minimum edge clearance'),-2);
assert.equal(metric('offset',{w:48,h:32,t:6},'Inner width'),36);
assert.equal(metric('offset',{w:48,h:32,t:6},'Ring area'),48*32-36*20);
assert.equal(metric('revolve',{ro:24,ri:12},'Wall thickness'),12);
assert.equal(metric('sweep',{R:30,r:10},'Outside bend radius'),40);
assert.equal(metric('loft',{a:40,b:20},'Half-height side'),30);
assert.equal(metric('loft',{s:12},'Volume'),metric('loft',{s:-12},'Volume'));
assert.equal(metric('pattern',{n:8},'Angular spacing'),45);
assert.ok(metric('pattern',{n:10,R:18,d:12},'Adjacent hole gap')<0);
assert.equal(metric('shell',{h:32,t:6},'Cavity depth'),26);
assert.equal(metric('shell',{w:52,h:32,t:4},'Material volume'),52*36*32-44*28*28);
assert.equal(metric('offset',{w:NaN},'Inner width'),40);
assert.equal(metric('offset',{w:999,t:-99},'Inner width'),68);
// Input, reset and prediction event fixtures (not browser testing).
const d=demos.find(d=>d.id==='extrude'),inputs=d.controls.map(([key,,min,max,value,type])=>({dataset:{visualKey:key},type:type==='check'?'checkbox':'range',value,checked:!!value})),readout={innerHTML:''},answer={value:''},feedback={textContent:''};
const panel={dataset:{visual:d.id},querySelectorAll:s=>s==='[data-visual-key]'?inputs:[],querySelector:s=>({'[data-visual-output]':readout,'[data-visual-answer]':answer,'[data-visual-feedback]':feedback})[s]};
for(const input of inputs)input.closest=()=>panel;
inputs.find(i=>i.dataset.visualKey==='through').checked=true;
handlers.input({target:inputs.find(i=>i.dataset.visualKey==='through')});
assert.ok(readout.innerHTML.includes('Remaining floor'));assert.ok(inputs.find(i=>i.dataset.visualKey==='depth').disabled);
function click(attr){const b={closest:()=>panel,hasAttribute:s=>s===attr};handlers.click({target:{closest:()=>b}});}
click('data-visual-check');assert.match(feedback.textContent,/Enter/);answer.value='5';click('data-visual-check');assert.match(feedback.textContent,/Not quite/);answer.value='0';click('data-visual-check');assert.match(feedback.textContent,/Correct/);click('data-visual-reset');assert.equal(answer.value,'');assert.equal(feedback.textContent,'');assert.equal(inputs.find(i=>i.dataset.visualKey==='through').checked,false);
console.log('Visual lab: '+states+' parameter states, 9 prediction checks, boundary, route/link and interaction fixtures passed');
