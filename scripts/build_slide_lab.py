#!/usr/bin/env python3
"""Original slide assembly. CadQuery/OCP validates component geometry and prescribed poses.
No native CAD mate solver or mechanical simulation is claimed. Optional local authoring tool.
"""
import math, json, hashlib, sys
from pathlib import Path
import cadquery as cq
from build_advanced_lab import paths, svg_drawing, cyl

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'Upload_1/learn/advanced-modeling-lab'
P=math.pi

def block(x,y,z):
    return cq.Workplane('XY').box(x,y,z,centered=(True,True,False)).val()
def build_parts():
    base=block(120,60,8)
    for x in (-42,42):
        for y in (-24,24):
            base=base.cut(cyl(2.5,8,(x,y,0)))
    support=block(10,60,30)
    for y in (-18,18):
        support=support.cut(cyl(5.1,10,(-5,y,16),(1,0,0)))
    rail=cyl(5,120,(-60,0,0),(1,0,0))
    carrier=cq.Workplane('XY').box(30,50,24,centered=(True,True,False)).edges('|X and >Z').chamfer(2).val()
    for y in (-18,18):
        carrier=carrier.cut(cyl(5.25,30,(-15,y,12),(1,0,0)))
    carrier=carrier.cut(block(20,20,4).translate((0,0,20)))
    return {
      'base':(base.clean(),120*60*8-4*P*2.5**2*8,.0027,1),
      'support':(support.clean(),10*60*30-2*P*5.1**2*10,.0027,2),
      'rail':(rail,P*5**2*120,.00785,2),
      'carriage':(carrier.clean(),30*(50*24-4-2*P*5.25**2)-1600,.0027,1)}
def poses(parts,x):
    return [('base','base',(0,0,0)),('left-support','support',(-55,0,8)),('right-support','support',(55,0,8)),('left-rail','rail',(0,-18,24)),('right-rail','rail',(0,18,24)),('carriage','carriage',(x,0,12))]
def calc(parts,x):
    items=[(name,k,parts[k][0].translate(t)) for name,k,t in poses(parts,x)]
    overlaps=[]
    for i,(name,k,s) in enumerate(items):
        for name2,k2,s2 in items[i+1:]:
            # B-rep common volume, including actual bore clearance.
            v=s.intersect(s2).Volume()
            if v>1e-6: overlaps.append((name,name2,v))
    mass=sum(parts[k][2]*s.Volume() for _,k,s in items)
    center=sum(parts[k][2]*s.Volume()*s.Center().x for _,k,s in items)/mass
    analytic_mass=sum(v*d*n for _,v,d,n in parts.values())
    analytic_x=x*parts['carriage'][1]*parts['carriage'][2]/analytic_mass
    # For tested positions up to |x|=40, pocket does not reach support interior.
    overlap=max(0,abs(x)-35)*(50*24-4-2*P*5.25**2)
    assert abs(mass-analytic_mass)<1e-6 and abs(center-analytic_x)<1e-6
    assert abs(sum(r[2] for r in overlaps)-overlap)<.001,(x,overlaps,overlap)
    assert [(a,b) for a,b,_ in overlaps]==([('right-support' if x>0 else 'left-support','carriage')] if overlap>0 else [])
    return {'x':x,'mass':mass,'centroidX':center,'clearance':35-abs(x),'overlap':overlap,
            'pairs':[[a,b,v] for a,b,v in overlaps]},items

NOTES={
 'base':['BASE · 1 REQUIRED','120 × 60 × 8; XY center at origin.','Bottom Z0; top Z8.','4 × Ø5 THROUGH along Z.','Hole centers (±42, ±24).','Uniform density 0.00270 g/mm³.'],
 'support':['SUPPORT · 2 REQUIRED','10 along X × 60 along Y × 30 along Z.','Centered XY; bottom Z0.','2 × Ø10.2 THROUGH along X.','Axes at Y=±18, Z=16.','Install at X=±55, Z=8.','Uniform density 0.00270 g/mm³.'],
 'rail':['GUIDE RAIL · 2 REQUIRED','Ø10 × 120 length; along X.','Axis at Y0, Z0; X−60 to +60.','Install at Y=±18, Z=24.','Uniform density 0.00785 g/mm³.'],
 'carriage':['CARRIAGE · 1 REQUIRED','30 along X × 50 along Y × 24 along Z.','Centered XY; bottom Z0.','2 × Ø10.5 THROUGH along X.','Axes at Y=±18, Z=12.','2 mm × 45° on both upper X-parallel edges.','Centered 20 × 20 pocket, depth 4','from upper face; pocket corners square.','Install bottom Z12, center X=s.','Aluminum density 0.00270 g/mm³.']}
COLORS={'base':'#a6bdca','support':'#627e93','rail':'#a9b7bd','carriage':'#ca9a4f'}
def projection(items):
    # Exploded-like assembly picture showing true visible HLR edges of compound.
    compound=cq.Compound.makeCompound([s for _,_,s in items])
    _,vis,b=paths(compound,(1,-1,1),(1,1,0))
    scale=min(550/b.xlen,290/b.ylen)
    tx=320-(b.xmin+b.xmax)*scale/2;ty=170+(b.ymin+b.ymax)*scale/2
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 350" role="img" aria-label="CAD-derived isometric assembly at neutral position"><rect width="640" height="350" fill="#eef5f8"/><g transform="translate(%s %s) scale(%s %s)" fill="none" stroke="#153b50" stroke-width="%s" stroke-linejoin="round">%s</g></svg>'%(tx,ty,scale,-scale,1.5/scale,''.join('<path d="'+p+'"/>' for p in vis))

def main():
    parts=build_parts()
    for k,(s,v,d,n) in parts.items():
        assert s.isValid() and len(s.Solids())==1 and abs(s.Volume()-v)<.001,(k,s.Volume(),v)
    # STEP exports with stable local part origin; compound assembled pose separately.
    meta={}
    for k,(s,v,d,n) in parts.items():
        stem='guide-slide-'+k
        f=OUT/(stem+'.step')
        if '--keep-step' not in sys.argv or not f.exists(): cq.exporters.export(s,str(f))
        imported=cq.importers.importStep(str(f)).val()
        assert imported.isValid() and abs(imported.Volume()-v)<.001 and (imported.Center()-s.Center()).Length<.001
        sheet=svg_drawing(s,'WB-A05-'+k.upper(),k.title(),NOTES[k]).replace('mm / 1 of 2','mm / 1 of 1').replace('See section sheet for internal details.','See feature schedule for internal details.')
        (OUT/(stem+'.svg')).write_text(sheet)
        meta[k]={'volume':v,'mass':v*d,'density':d,'quantity':n,'step':f.name,'drawing':stem+'.svg','sha256':hashlib.sha256(f.read_bytes()).hexdigest()}
    cases=[]
    for x in (-40,-35,-32,-16,0,16,32,35,40):
        result,items=calc(parts,x);cases.append(result)
        print(x,result['mass'],result['centroidX'],result['overlap'])
        if x==0:
            (OUT/'guide-slide-preview.svg').write_text(projection(items))
            f=OUT/'guide-slide-assembly.step'
            if '--keep-step' not in sys.argv or not f.exists():
                assembly=cq.Assembly(name='Guide-slide')
                for name,k,t in poses(parts,0):
                    assembly.add(parts[k][0],name=name,loc=cq.Location(cq.Vector(*t)))
                assembly.save(str(f))
            imported=cq.importers.importStep(str(f)).val()
            assert len(imported.Solids())==6,(len(imported.Solids()),'assembly STEP')
            assert abs(sum(s.Volume() for s in imported.Solids())-sum(v*n for _,v,d,n in parts.values()))<.001
            def signature(s): return tuple(round(v,5) for v in (s.Volume(),s.Center().x,s.Center().y,s.Center().z))
            assert sorted(signature(s) for s in imported.Solids())==sorted(signature(s) for _,_,s in items),'STEP assembly positions'
            meta['assembly']={'step':f.name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()}
    out={'parts':meta,'cases':cases,'crossSection':50*24-4-2*P*5.25**2}
    (ROOT/'Upload_1'/'assembly-data.js').write_text('/* Generated by scripts/build_slide_lab.py. */\nwindow.WB_SLIDE = '+json.dumps(out,ensure_ascii=False,indent=2)+';\n')

if __name__=='__main__':main()
