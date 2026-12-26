// Build-only interface: the retired source is used to recognize version-1
// record IDs and exam dimensions, never as a second browser-facing course.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../Upload_1'),ctx=vm.createContext({window:{},document:{querySelector:()=>({})},academyEmpty:()=>({})});
for(const name of ['data.js','lessons.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx);
vm.runInContext('const GUIDE=window.LESSON_GUIDES;',ctx);
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
vm.runInContext(app.slice(0,app.indexOf('const NAV=')),ctx);
vm.runInContext(app.slice(app.indexOf('const terms='),app.indexOf('const formulas=')),ctx);
vm.runInContext(fs.readFileSync(path.join(root,'academy-data.js'),'utf8'),ctx);
const data=vm.runInContext(`({units:ACADEMY,compat:{models:library.map(e=>e.id),terms:terms.map(t=>t[0]),exams:examDefs.map(e=>({id:e.id,minutes:e.minutes,level:e.level,options:questions(e).map(q=>q.options?.length||0)}))}})`,ctx);
process.stdout.write(JSON.stringify(data));
