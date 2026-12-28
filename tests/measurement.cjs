'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
module.exports = function(site) {
  const origin = 'https://workbenchcad.github.io';
  const parentCode = fs.readFileSync(path.join(site,'measurement-client.js'),'utf8');
  const frameCode = fs.readFileSync(path.join(site,'measurement-frame.js'),'utf8');
  const id = frameCode.match(/const measurementId = '([^']+)'/)[1];
  assert.match(id,/^G-[A-Z0-9]+$/);
  const pref = 'workbench-measurement-v1';
  function node(tag) { return {tag, children:[], attrs:{}, append(...n){this.children.push(...n)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this[k]=f},focus(){},remove(){this.removed=true}}; }
  function parent(saved={}, url=origin+'/learn/c01/?ignored=private#test') {
    const items=[], messages=[], handlers={}, storage=new Map(Object.entries(saved));
    const document={body:node('body'),location:{search:'?wb_analytics_debug=1'},querySelector:()=>({href:url}),createElement(tag){const n=node(tag);if(tag==='iframe')n.contentWindow={postMessage:(data,target)=>messages.push({data,target})};items.push(n);return n}};
    const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
    vm.runInNewContext(parentCode,{document,window:{addEventListener:(k,f)=>handlers[k]=f},URL,URLSearchParams,localStorage});
    return {items,messages,handlers,storage,button:name=>items.find(n=>n.tag==='button'&&n.textContent===name),panel:items.find(n=>n.tag==='section'),frames:()=>items.filter(n=>n.tag==='iframe')};
  }
  const p=parent();
  assert.equal(p.panel.hidden,false); assert.equal(p.frames().length,0);
  p.button('Decline analytics').click(); assert.equal(p.frames().length,0); assert.equal(p.storage.get(pref),'no');
  p.button('Privacy settings').click();p.button('Allow analytics').click();
  const frame=p.frames()[0]; assert.equal(frame.src,'/measurement-frame.html?v=1'); assert.equal(frame.attrs.sandbox,'allow-scripts'); assert.equal(frame.referrerPolicy,'no-referrer');
  assert.equal(p.messages.length,0);frame.load();
  assert.equal(JSON.stringify(p.messages[0].data),JSON.stringify({type:'wb:measure',route:'/learn/c01/',debug:true}));
  p.button('Privacy settings').click();p.button('Decline analytics').click(); assert.equal(frame.removed,true);frame.load();assert.equal(p.messages.length,1);
  p.button('Privacy settings').click();p.button('Allow analytics').click();assert.equal(p.frames().length,1);
  assert.equal(parent({[pref]:'no'}).frames().length,0);
  assert.equal(parent({'workbench-analytics-preference-v4':'yes'}).frames().length,0);
  assert.equal(parent({'workbench-analytics-preference-v4':'no'}).panel.hidden,true);
  assert.equal(parent({'workbench-analytics-preference-v3':'no'}).panel.hidden,true);
  assert.equal(parent({[pref]:'yes'},origin+'/feedback/').items.length,0);
  assert.equal(parent({[pref]:'yes'},'https://example.org/learn/c01/').items.length,0);
  const other=parent({[pref]:'yes'});other.handlers.storage({key:pref,newValue:'no'});assert.equal(other.frames()[0].removed,true);
  function receiver(frameOrigin='null', top=false, locked=false) {
    const messages=[], scripts=[], handlers={}, parent={postMessage:(data,target)=>messages.push({data,target})};
    const window={parent,origin:frameOrigin,addEventListener:(k,f)=>handlers[k]=f};
    if(top)window.parent=window;
    const document={head:{append:s=>scripts.push(s)},createElement:()=>({}),addEventListener(){}};
    Object.defineProperty(document,'cookie',{configurable:!locked,get(){throw Error('opaque')},set(){throw Error('opaque')}});
    vm.runInNewContext(frameCode,{window,document,URL,Date,Math,Map});
    return {document,window,scripts,messages,load:(route='/learn/c01/',source=parent,from=origin)=>handlers.message?.({origin:from,source,data:{type:'wb:measure',route,debug:false}})};
  }
  const r=receiver();assert.equal(r.scripts.length,0);
  r.load('/learn/c01/',{},origin);r.load('/learn/c01/',undefined,'https://example.com');
  for(const route of ['/learn/c41/','/feedback/','/learn/c01/?private','/learn/c01/#note'])r.load(route);
  assert.equal(r.scripts.length,0);
  r.load();r.load();assert.equal(r.scripts.length,1);
  assert.equal(r.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id='+id); assert.equal(r.scripts[0].referrerPolicy,'no-referrer');
  assert.equal(r.document.cookie,'');r.document.cookie='_ga=synthetic; path=/';assert.equal(r.document.cookie,'_ga=synthetic');
  r.document.cookie='private=forbidden';assert.equal(r.document.cookie,'_ga=synthetic');
  const commands=r.window.dataLayer.map(args=>Array.from(args));
  assert.equal(JSON.stringify(commands.map(a=>a[0])),JSON.stringify(['js','consent','config','event']));
  assert.equal(commands[1][2].analytics_storage,'granted');for (const k of ['ad_storage','ad_user_data','ad_personalization'])assert.equal(commands[1][2][k],'denied');
  assert.equal(commands[2][1],id);assert.equal(commands[2][2].send_page_view,false);assert.equal(commands[2][2].allow_google_signals,false);assert.equal(commands[2][2].allow_ad_personalization_signals,false);
  assert.match(commands[2][2].client_id,/^\d+\.\d+$/);assert.equal(commands[3][1],'page_view');assert.equal(commands[3][2].send_to,id);assert.equal(commands[3][2].page_location,origin+'/learn/c01/');assert.equal(commands[3][2].page_referrer,'');
  for(const bad of [receiver(origin),receiver('null',true),receiver('null',false,true)]){bad.load();assert.equal(bad.scripts.length,0);}
  // An offline shell uses the new client version and never intercepts Google.
  const handlers={}, requests=[],cache={addAll:async reqs=>requests.push(...reqs),match:async()=>({fromCache:true})};
  vm.runInNewContext(fs.readFileSync(path.join(site,'sw.js'),'utf8'),{URL,Request,Response,location:{origin},self:{registration:{scope:origin+'/'},addEventListener:(k,f)=>handlers[k]=f},caches:{open:async()=>cache},fetch:async()=>{throw Error('offline')}});
  let install;handlers.install({waitUntil:p=>install=p});
  install.then(()=>{assert.ok(requests.every(r=>r.cache==='reload'));assert.ok(requests.some(r=>r.url.endsWith('/measurement-client.js?v=1')));assert.ok(!requests.some(r=>r.url.includes('analytics-client')));let intercepted=false;handlers.fetch({request:{method:'GET',url:'https://www.googletagmanager.com/gtag/js'},respondWith:()=>{intercepted=true}});assert.equal(intercepted,false);console.log('Ground-up measurement consent, isolation, one destination and cache checks passed');}).catch(e=>{console.error(e);process.exitCode=1});
};
