'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'_site');
for(const name of ['privacy','terms','feedback']){
  const page=fs.readFileSync(path.join(root,name,'index.html'),'utf8');
  assert.ok(page.includes('Contact &amp; feedback'));
  assert.ok(!/<script[^>]+src="https?:/i.test(page));
  assert.ok(!page.includes('<form'));
}
const code=fs.readFileSync(path.join(root,'feedback/copy.js'),'utf8');
const fixture={value:'',focus(){this.focused=true},select(){this.selected=true}};
const status={textContent:''};let click, clipboard='';
const button={addEventListener(event,handler){assert.equal(event,'click');click=handler}};
const env={document:{querySelector:s=>({'#feedback-draft':fixture,'#copy-status':status,'#copy-feedback':button}[s])},navigator:{clipboard:{writeText:async s=>{clipboard=s}}}};
vm.runInNewContext(code,env);
(async()=>{
  await click();assert.equal(clipboard,'');assert.match(status.textContent,/Write a message/);
  fixture.value='Synthetic lesson correction';await click();
  assert.equal(clipboard,fixture.value);assert.match(status.textContent,/Copied/);
  env.navigator.clipboard.writeText=async()=>{throw Error('unavailable')};await click();
  assert.ok(fixture.selected);assert.match(status.textContent,/manually/);
  console.log('Support pages: local-only feedback draft, empty message, copy success and manual fallback passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
