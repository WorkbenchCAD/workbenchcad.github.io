#!/usr/bin/env python3
"""Optional independent kernel cross-check against actual Visual Lab JS outputs.
Requires preinstalled CadQuery; no downloads, native workflow or GUI claims.
"""
import json
import math
import subprocess
from pathlib import Path
import cadquery as cq

ROOT = Path(__file__).resolve().parents[1]
cases = [
    ('extrude', {'t': 20, 'd': 16, 'depth': 8}),
    ('extrude', {'t': 24, 'd': 16, 'through': 1}),
    ('extrude', {'t': 8, 'd': 24, 'depth': 24}),
    ('offset', {'w': 48, 'h': 32, 't': 6}),
    ('offset', {'w': 32, 'h': 24, 't': 10}),
    ('revolve', {'ro': 24, 'ri': 12, 'h': 24}),
    ('revolve', {'ro': 16, 'ri': 14, 'h': 40}),
    ('sweep', {'R': 30, 'r': 10}),
    ('sweep', {'R': 20, 'r': 12}),
    ('sweep', {'R': 40, 'r': 4}),
    ('loft', {'a': 40, 'b': 20, 'h': 32, 's': 12}),
    ('loft', {'a': 24, 'b': 36, 'h': 48, 's': -12}),
    ('loft', {'a': 36, 'b': 36, 'h': 20, 's': 0}),
    ('shell', {'w': 52, 'h': 32, 't': 4}),
    ('shell', {'w': 38, 'h': 20, 't': 8}),
]
code = """const fs=require('fs'),vm=require('vm');
const ctx=vm.createContext({document:{addEventListener(){}}});
vm.runInContext(fs.readFileSync('Upload_1/visual.js','utf8'),ctx);
ctx.cases=JSON.parse(fs.readFileSync(0,'utf8'));
console.log(JSON.stringify(vm.runInContext('cases.map(([id,p])=>visualCompute(VISUALS.find(x=>x.id===id),p))',ctx)));
"""
results = json.loads(subprocess.check_output(['node', '-e', code], input=json.dumps(cases), text=True, cwd=ROOT))
for (kind, _), result in zip(cases, results):
    p = result['p']
    metrics = {key: value for key, value, unit in result['metrics']}
    if kind == 'extrude':
        t, d = p['t'], p['d']
        cut = t if p['through'] else min(t, p['depth'])
        shape = cq.Workplane('XY').box(56, 40, t, centered=(True, True, False)).cut(cq.Solid.makeCylinder(d/2, cut, cq.Vector(0,0,t-cut)))
        expected = metrics['Solid volume']
    elif kind == 'offset':
        w,h,t = map(p.get, ('w','h','t'))
        shape = cq.Workplane('XY').rect(w,h).rect(w-2*t,h-2*t).extrude(1)
        expected = metrics['Ring area']
    elif kind == 'revolve':
        ro,ri,h = map(p.get, ('ro','ri','h'))
        shape = cq.Workplane('XZ').polyline([(ri,0),(ro,0),(ro,h),(ri,h)]).close().revolve(360,(0,0),(0,1))
        expected = metrics['Volume']
    elif kind == 'sweep':
        R,r = map(p.get, ('R','r'))
        path = cq.Wire.assembleEdges([cq.Edge.makeCircle(R,cq.Vector(),cq.Vector(0,0,1),0,90)])
        shape = cq.Workplane(cq.Plane(origin=(R,0,0),xDir=(1,0,0),normal=(0,1,0))).circle(r).sweep(path)
        expected = metrics['Volume']
    elif kind == 'loft':
        a,b,h,s = map(p.get, ('a','b','h','s'))
        shape = cq.Workplane('XY').rect(a,a).workplane(offset=h).center(s,0).rect(b,b).loft(ruled=True)
        expected = metrics['Volume']
    else:
        w,h,t = map(p.get, ('w','h','t'))
        shape = cq.Workplane('XY').box(w,36,h).faces('>Z').shell(-t)
        expected = metrics['Material volume']
    solid = shape.val()
    assert solid.isValid() and len(shape.solids().vals()) == 1, (kind,p)
    assert abs(solid.Volume()-expected)<0.001,(kind,p,solid.Volume(),expected)
print(f'{len(cases)} Visual Lab states independently checked with valid CAD-kernel solids; volume agreement <0.001 mm³ (ring uses unit thickness).')
