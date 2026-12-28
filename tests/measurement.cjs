'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
module.exports = async function(site) {
  const origin = 'https://workbenchcad.github.io', id = 'G-4WFLY7LMW2', pref = 'workbench-measurement-v2';
  const code = fs.readFileSync(path.join(site,'measurement-client.js'),'utf8');
  function node(tag) { return {tag, children:[], attrs:{}, append(...n){this.children.push(...n)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this[k]=f},focus(){},remove(){this.removed=true}}; }
  function fixture(saved={}, url=origin+'/learn/c01/?ignored=private#test', quota=false) {
    const nodes=[], handlers={}, storage=new Map(Object.entries(saved)), cookieWrites=[];
    let reloads=0, observed, disconnected=false;
    const window={addEventListener:(k,f)=>handlers[k]=f,location:{reload:()=>reloads++},PerformanceObserver:class{
      constructor(fn){observed=fn} observe(){} disconnect(){disconnected=true}
    }};
    const document={body:node('body'),head:node('head'),location:{search:'?wb_analytics_debug=1'},
      querySelector:s=>s==='link[rel="canonical"]'?{href:url}:null,createElement(tag){const n=node(tag);nodes.push(n);return n}};
    Object.defineProperty(document,'cookie',{set:v=>cookieWrites.push(v)});
    const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>{if(quota)throw Error('quota');storage.set(k,v)},removeItem:k=>storage.delete(k)};
    vm.runInNewContext(code,{document,window,URL,URLSearchParams,localStorage});
    return {nodes,window,storage,handlers,cookieWrites,button:n=>nodes.find(x=>x.tag==='button'&&x.textContent===n),
      panel:()=>nodes.find(n=>n.tag==='section'),scripts:()=>document.head.children, reloads:()=>reloads,
      disconnected:()=>disconnected, observe:entries=>observed({getEntries:()=>entries})};
  }
  const p=fixture();
  assert.equal(p.panel().hidden,false); assert.equal(p.scripts().length,0);assert.equal(p.window['ga-disable-'+id],true);
  p.button('Decline analytics').click();assert.equal(p.scripts().length,0);assert.equal(p.storage.get(pref),'no');
  p.button('Privacy settings').click();p.button('Allow analytics').click();
  assert.equal(p.scripts().length,1);assert.equal(p.scripts()[0].src,'https://www.googletagmanager.com/gtag/js?id='+id);
  assert.equal(p.scripts()[0].referrerPolicy,'no-referrer');assert.equal(p.window['ga-disable-'+id],false);
  const commands=Array.from(p.window.dataLayer, a=>Array.from(a));
  assert.deepEqual(commands.map(a=>a[0]),['js','consent','config','event']);
  assert.equal(commands[1][2].analytics_storage,'granted');for(const k of ['ad_storage','ad_user_data','ad_personalization'])assert.equal(commands[1][2][k],'denied');
  assert.equal(commands[2][1],id);assert.equal(commands[2][2].send_page_view,false);assert.equal(commands[2][2].allow_google_signals,false);
  assert.equal(commands[2][2].allow_ad_personalization_signals,false);assert.equal(commands[2][2].cookie_expires,0);
  assert.equal(commands[3][1],'page_view');assert.equal(commands[3][2].send_to,id);
  assert.equal(commands[3][2].page_location,origin+'/learn/c01/');assert.equal(commands[3][2].page_referrer,'');
  assert.ok(!JSON.stringify(commands).includes('private'));assert.equal(commands[3][2].debug_mode,true);
  p.button('Privacy settings').click();p.button('Decline analytics').click();
  assert.equal(p.window['ga-disable-'+id],true);assert.equal(p.scripts()[0].removed,true);assert.equal(p.disconnected(),true);
  assert.equal(p.reloads(),1);assert.equal(p.cookieWrites.length,2);assert.ok(p.cookieWrites.every(s=>s.startsWith('wb_ga')));
  p.button('Privacy settings').click();p.button('Allow analytics').click();assert.equal(p.scripts().length,1);
  assert.equal(fixture({[pref]:'no'}).scripts().length,0);
  assert.equal(fixture({'workbench-measurement-v1':'yes'}).scripts().length,0);
  assert.equal(fixture({'workbench-measurement-v1':'no'}).panel().hidden,true);
  assert.equal(fixture({'workbench-analytics-preference-v4':'no'}).panel().hidden,true);
  assert.equal(fixture({[pref]:'yes'},origin+'/feedback/').nodes.length,0);
  assert.equal(fixture({[pref]:'yes'},'https://example.org/learn/c01/').nodes.length,0);
  const other=fixture({[pref]:'yes'});other.handlers.storage({key:pref,newValue:'no'});
  assert.equal(other.window['ga-disable-'+id],true);assert.equal(other.reloads(),1);
  const quota=fixture({[pref]:'yes'},undefined,true);quota.button('Privacy settings').click();quota.button('Decline analytics').click();
  assert.equal(quota.window['ga-disable-'+id],true);assert.equal(quota.reloads(),0);assert.equal(quota.storage.has(pref),false);
  assert.ok(!p.nodes.some(n=>n.tag==='iframe'));
  const handlers={}, requests=[],cache={addAll:async reqs=>requests.push(...reqs),match:async()=>({fromCache:true})};
  vm.runInNewContext(fs.readFileSync(path.join(site,'sw.js'),'utf8'),{URL,Request,Response,location:{origin},self:{registration:{scope:origin+'/'},addEventListener:(k,f)=>handlers[k]=f},caches:{open:async()=>cache},fetch:async()=>{throw Error('offline')}});
  let install;handlers.install({waitUntil:p=>install=p});await install;
  assert.ok(requests.every(r=>r.cache==='reload'));assert.ok(requests.some(r=>r.url.endsWith('/measurement-client.js?v=2')));
  assert.ok(!requests.some(r=>r.url.includes('measurement-frame')||r.url.includes('analytics-client')));
  let intercepted=false;handlers.fetch({request:{method:'GET',url:'https://www.googletagmanager.com/gtag/js'},respondWith:()=>{intercepted=true}});assert.equal(intercepted,false);
  console.log('Direct measurement opt-in, one canonical page view, withdrawal and cache checks passed');
};
