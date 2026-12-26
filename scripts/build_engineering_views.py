#!/usr/bin/env python3
"""Generate compact orthographic HLR curves and actual planar section profiles.
Requires CadQuery/OCP locally; CI serves committed deterministic data.
No changes to originals, dimensions, progress, or answer targets.
"""
import json, math, re
from pathlib import Path
import cadquery as cq
from OCP.HLRBRep import HLRBRep_Algo, HLRBRep_HLRToShape
from OCP.HLRAlgo import HLRAlgo_Projector
from OCP.gp import gp_Ax2,gp_Pnt,gp_Dir
from OCP.BRepLib import BRepLib
ROOT=Path(__file__).resolve().parents[1]
def load():
    return json.loads((ROOT/'Upload_1/data.js').read_text().strip().removeprefix('window.EXERCISES = ').removesuffix(';'))
def shape_for(s):
    w=cq.Workplane('XY',origin=(0,0,s['z']))
    if s['kind']=='circle': return w.center(s['x'],s['y']).circle(s['r']).extrude(s['t']).val()
    if s['kind']=='polygon': return w.polyline(s['points']).close().extrude(s['t']).val()
    body=w.center(s['x']+s['w']/2,s['y']+s['h']/2).rect(s['w'],s['h']).extrude(s['t'])
    if s['kind']=='round': body=body.edges('|Z').fillet(s['r'])
    return body.val()
def make(e):
    result=None
    for s in e['shapes']:
        p=shape_for(s)
        result=p if result is None else result.fuse(p) if s['op']=='+' else result.cut(p)
    return result.clean()
def n(x): return format(round(x,3), '.3f').rstrip('0').rstrip('.') or '0'
def pt(v): return n(v.x)+','+n(v.y)
def edge_path(e):
    a,b=e.positionAt(0),e.positionAt(1)
    if e.geomType()=='LINE': return 'M'+pt(a)+'L'+pt(b)
    if e.geomType()=='CIRCLE':
        r=e.radius()
        center=e.arcCenter()
        # Two half-arcs for a complete circle; use quarter-point orientation.
        mid=e.positionAt(.5); q=e.positionAt(.25)
        cr=(a.x-center.x)*(q.y-center.y)-(a.y-center.y)*(q.x-center.x)
        sweep=int(cr>0)
        if (a-b).Length<1e-5:
            return 'M'+pt(a)+'A'+n(r)+','+n(r)+' 0 0 '+str(sweep)+' '+pt(mid)+'A'+n(r)+','+n(r)+' 0 0 '+str(sweep)+' '+pt(a)
        large=int(e.Length()/r>math.pi+1e-7)
        return 'M'+pt(a)+'A'+n(r)+','+n(r)+' 0 '+str(large)+' '+str(sweep)+' '+pt(b)
    # Non-circular curves approximated at ≤0.02 mm chordal display tolerance.
    points,_=e.sample(.02)
    return 'M'+'L'.join(pt(x) for x in points)
def paths(body,d,x):
    a=HLRBRep_Algo();a.Add(body.wrapped);a.Projector(HLRAlgo_Projector(gp_Ax2(gp_Pnt(),gp_Dir(*d),gp_Dir(*x))));a.Update();a.Hide();h=HLRBRep_HLRToShape(a)
    def merged(parts):
        p=[]
        for q in parts:
            if not q.IsNull():
                BRepLib.BuildCurves3d_s(q,1e-7)
                p.extend(edge_path(e) for e in cq.Shape(q).Edges())
        return ''.join(dict.fromkeys(p))
    return [merged([h.VCompound(),h.Rg1LineVCompound(),h.OutLineVCompound()]),merged([h.HCompound(),h.OutLineHCompound()])]
def section(body,e,b):
    cuts=[s for s in e['shapes'] if s['op']=='-']
    if not cuts: return None
    # Select a plane through the first circular cut, otherwise a cut midpoint.
    s=next((s for s in cuts if s['kind']=='circle'),cuts[0])
    y=s['y'] if s['kind']=='circle' else (sum(p[1] for p in s['points'])/len(s['points']) if s['kind']=='polygon' else s['y']+s['h']/2)
    if not b.ymin+1e-7<y<b.ymax-1e-7:return None
    faces=body.intersect(cq.Face.makePlane(5000,5000,cq.Vector(0,y,0),cq.Vector(0,-1,0))).Faces()
    if not faces:return None
    result=[]
    for face in faces:
        if face.Area()<1e-6: continue
        rings=[]
        for wire in [face.outerWire(),*face.innerWires()]:
            points,_=wire.sample(.02)
            rings.append('M'+'L'.join(n(p.x)+','+n(p.z) for p in points)+'Z')
        result.append(''.join(rings))
    return [round(y,4),result] if result else None
def main():
    result={}
    for e in load():
        body=make(e);b=body.BoundingBox()
        assert body.isValid(),e['id']
        assert abs(body.Volume()-e['volume'])<.002,(e['id'],body.Volume(),e['volume'])
        assert (body.Center()-cq.Vector(*e['com'])).Length<.0002,(e['id'],body.Center(),e['com'])
        result[e['id']]=[[round(v,4) for v in (b.xmin,b.xmax,b.ymin,b.ymax,b.zmin,b.zmax)], [paths(body,d,x) for d,x in [((0,0,1),(1,0,0)),((0,-1,0),(1,0,0)),((1,0,0),(0,1,0))]], section(body,e,b)]
        print(e['id'],flush=True)
    # Six bounded public bundles; no private input, no accidental upload allowlist.
    items=list(result.items())
    for i in range(6):
        chunk=dict(items[i*27:(i+1)*27])
        (ROOT/'Upload_1'/f'engineering-views-{i+1}.js').write_text('window.ENGINEERING_VIEWS=Object.assign(window.ENGINEERING_VIEWS||{},'+json.dumps(chunk,separators=(',',':'))+');\n')
    print(f'{len(result)} CAD-kernel models and three HLR projections verified against existing volumes and centroids.')
if __name__=='__main__':main()
