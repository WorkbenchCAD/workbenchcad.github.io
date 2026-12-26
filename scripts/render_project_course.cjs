const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../Upload_1'),ctx=vm.createContext({window:{}});
for(const f of ['project-geometry-1.js','project-geometry-2.js','project-geometry-3.js','project-capstone-data.js','project-course.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const output=vm.runInContext(`(()=>{
const sheets=Object.fromEntries(COURSE_PROJECTS.filter(p=>p.id!=='P10').map(p=>[p.id.toLowerCase()+'.svg',projectDrawing(p.id,p.title,projectData(p.id).geometry,p.spec)]));
const c=window.PROJECT_CAPSTONE;
sheets['p10.svg']=projectDrawing('P10','Pivot linkage assembly',c.geometry,capstoneAssemblySpec);
for(const [k,p] of Object.entries(c.parts))sheets['p10-'+k+'.svg']=projectDrawing('P10-'+k,p.title,p.geometry,capstoneSpecs[k]);
const projects=COURSE_PROJECTS.map(p=>{const {lessons,phase,time,...content}=p;if(p.id==='P10'){return {...content,parts:Object.fromEntries(Object.entries(c.parts).map(([k,v])=>[k,{title:v.title,step:v.step,spec:capstoneSpecs[k]}])),assembly:c.assembly,assemblySpec:capstoneAssemblySpec,mass:c.mass,poses:c.poses}}const d=projectData(p.id);return {...content,axis:['X','Y','Z'][projectAxis(p.id)],step:d.step,states:d.states.map(v=>({mass:v.mass,centroid:v.centroid[projectAxis(p.id)],measurement:v.measurement}))}});
return {projects,sheets,steps:Object.assign(Object.fromEntries(Object.values(window.PROJECT_GEOMETRY).map(p=>[p.step,p.sha256])),Object.fromEntries(Object.values(c.parts).map(p=>[p.step,p.sha256])),{[c.assembly]:c.sha256})};
})()`,ctx);
process.stdout.write(JSON.stringify(output));
