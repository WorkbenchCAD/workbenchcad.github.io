/* Generate identical no-JavaScript engineering sheets from committed data, not code from users. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../Upload_1'),c=vm.createContext({window:{}});
for(const f of ['data.js',...Array.from({length:6},(_,i)=>'engineering-views-'+(i+1)+'.js'),'engineering.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
const output=vm.runInContext('Object.fromEntries(window.EXERCISES.map(e=>[e.id,[engineeringSheet(e),engineeringTable(e)]]))',c);
process.stdout.write(JSON.stringify(output));
