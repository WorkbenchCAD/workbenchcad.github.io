#!/usr/bin/env python3
"""Original progressive CAD project course. Local authoring requires CadQuery 2.7.
Actual B-reps, HLR and planar intersections; no copied exam content."""
import cadquery as cq, math,json,hashlib,re,html
from pathlib import Path
from build_engineering_views import paths,n
from build_advanced_lab import preview
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT.parent/'_project_step_reference'
OUT.mkdir(parents=True,exist_ok=True)
P=math.pi
def box(w,d,h,x=0,y=0,z=0):return cq.Workplane('XY').box(w,d,h,centered=(True,True,False)).translate((x,y,z)).val()
def cyl(r,h,x=0,y=0,z=0,d=(0,0,1)):return cq.Solid.makeCylinder(r,h,cq.Vector(x,y,z),cq.Vector(*d))
def roundbox(w,d,h,r):return cq.Workplane('XY').box(w,d,h,centered=(True,True,False)).edges('|Z').fillet(r).val()
def cut_many(s,tools):
    for t in tools:s=s.cut(t)
    return s.clean()
def plate(b):
    w=90 if b else 80
    s=roundbox(w,50,8,5)
    slot=cq.Workplane('XY').slot2D(28,10).extrude(8).val()
    s=cut_many(s,[slot]+[cyl(2.5,8,x,y) for x in (-w/2+10,w/2-10) for y in (-15,15)])
    v=(w*50-(4-P)*25-(18*10+P*25)-4*P*2.5**2)*8
    return s,v
def clevis(b):
    gap=28 if b else 22
    base=box(76,42,10)
    def ear(x):
        plane=cq.Plane(origin=(x,0,0),xDir=(0,1,0),normal=(1,0,0))
        return cq.Workplane(plane).moveTo(-14,10).lineTo(14,10).lineTo(14,35).threePointArc((0,49),(-14,35)).close().extrude(10).val()
    s=base.fuse(ear(-gap/2-10),ear(gap/2))
    s=cut_many(s,[cyl(7,gap+20,-gap/2-10,0,35,(1,0,0))]+[cyl(2.5,10,x,y) for x in (-27,27) for y in (-15,15)])
    v=76*42*10+2*(28*25+P*14**2/2-P*7**2)*10-4*P*2.5**2*10
    return s,v
def collar(b):
    L=42 if b else 36; k=8 if b else 6; h=23 if b else 20
    s=cq.Workplane('XZ').polyline([(0,0),(30,0),(30,8),(20,8),(20,L-1.5),(18.5,L),(0,L)]).close().revolve(360,(0,0),(0,1)).val()
    s=cut_many(s,[cyl(10,L),cyl(13,6,z=L-6),box(5,k,L,x=11.5),cyl(3,20,0,0,h,(0,1,0))]+[cyl(2.5,8,x,y) for x,y in [(25,0),(0,25),(-25,0),(0,-25)]])
    return s,None
def link(b):
    # common external tangents between unequal circular lobes centered x=0 and L
    L=68 if b else 56; r1,r2=22,14; q=(r1-r2)/L; v=math.sqrt(1-q*q)
    a=(r1*q,r1*v); c=(L+r2*q,r2*v)
    s=(cq.Workplane('XY').moveTo(*a).lineTo(*c).threePointArc((L+r2,0),(c[0],-c[1])).lineTo(a[0],-a[1]).threePointArc((-r1,0),a).close().extrude(12).val())
    slot=cq.Workplane('XY').center(L/2,0).slot2D(20,6).extrude(12).val()
    s=cut_many(s,[cyl(8,12),cyl(12,4,z=8),cyl(6 if b else 5,12,x=L),slot])
    return s,None
def reducer(b):
    H=80 if b else 64; dx=22 if b else 16; dy=8
    def ring(r,z,x=0,y=0):return cq.Workplane('XY',origin=(x,y,z)).circle(r).val()
    out=cq.Solid.makeLoft([ring(22,0),ring(14,H,dx,dy)],True)
    inside=cq.Solid.makeLoft([ring(18,0),ring(10,H,dx,dy)],True)
    s=out.fuse(cyl(28,6,z=-6),cyl(20,6,dx,dy,H))
    cutters=[inside,cyl(18,6,z=-6),cyl(10,6,dx,dy,H)]
    for c,z,rad in [((0,0),-6,24),((dx,dy),H,17)]:
        for x,y in [(rad,0),(0,rad),(-rad,0),(0,-rad)]:cutters.append(cyl(1.5,6,c[0]+x,c[1]+y,z))
    s=cut_many(s,cutters)
    fr=lambda r,R:H*P*(r*r+r*R+R*R)/3
    v=fr(22,14)-fr(18,10)+6*P*(28**2-18**2+20**2-10**2-8*1.5**2)
    return s,v
def sweep(b):
    R=30;Q=30 if b else 24;X=24+R;Y=R+20
    V=cq.Vector;q=math.sqrt(.5)
    ps=[cq.Edge.makeLine(V(0,0,0),V(24,0,0)),cq.Edge.makeThreePointArc(V(24,0,0),V(24+R*q,R-R*q,0),V(X,R,0)),cq.Edge.makeLine(V(X,R,0),V(X,Y,0)),cq.Edge.makeThreePointArc(V(X,Y,0),V(X,Y+Q*q,Q-Q*q),V(X,Y+Q,Q)),cq.Edge.makeLine(V(X,Y+Q,Q),V(X,Y+Q,Q+24))]
    path=cq.Wire.assembleEdges(ps);plane=cq.Plane(origin=(0,0,0),xDir=(0,1,0),normal=(1,0,0))
    outer=cq.Workplane(plane).circle(8).sweep(path).val();inner=cq.Workplane(plane).circle(5).sweep(path).val()
    s=outer.fuse(cyl(16,5,d=(1,0,0)),cyl(16,5,X,Y+Q,Q+19)).cut(inner)
    cuts=[]
    for y,z in [(12,0),(-12,0),(0,12),(0,-12)]:cuts.append(cyl(2,5,0,y,z,(1,0,0)))
    for x,y in [(12,0),(-12,0),(0,12),(0,-12)]:cuts.append(cyl(2,5,X+x,Y+Q+y,Q+19))
    s=cut_many(s,cuts)
    L=24+20+24+P*(R+Q)/2
    v=P*(8**2-5**2)*L+2*5*P*(16**2-8**2-4*2**2)
    return s,v
def sink(b):
    W=94 if b else 84;count=8 if b else 7
    base=roundbox(W,64,8,4)
    for i in range(count):
        x=(i-(count-1)/2)*10
        plane=cq.Plane(origin=(0,29,0),xDir=(1,0,0),normal=(0,-1,0))
        fin=cq.Workplane(plane).moveTo(x-2,8).lineTo(x+2,8).lineTo(x+2,28).threePointArc((x,30),(x-2,28)).close().extrude(58).val()
        base=base.fuse(fin)
    cuts=[box(W,12,22,z=8)]
    for x in (-W/2+5,W/2-5):
        for y in (-25,25):
            cuts.extend([cyl(2,8,x,y),cyl(3.5,3,x,y,z=5)])
    s=cut_many(base,cuts)
    v=(W*64-(4-P)*16)*8+count*(4*20+P*2**2/2)*(58-12)-4*P*(2**2*8+(3.5**2-2**2)*3)
    return s,v
def enclosure(b):
    W=102 if b else 90;D=64;H=34 if b else 28
    a=math.radians(4);q=math.tan(a);off=3/math.cos(a)
    def station(z,inner=False):
        return cq.Workplane('XY',origin=(0,0,z)).rect(W-2*z*q-(2*off if inner else 0),D-2*z*q-(2*off if inner else 0)).val()
    shell=cq.Solid.makeLoft([station(0),station(H)],True).cut(cq.Solid.makeLoft([station(3,True),station(H,True)],True))
    # ribs fully join bottom; four posts intersect floor and ribs do not cover hole axes.
    shell=shell.fuse(box(W-10,3,10,z=2)).fuse(box(3,D-10,10,z=2))
    cutters=[]
    for x in (-W/2+15,W/2-15):
        for y in (-20,20):
            shell=shell.fuse(cyl(6,14,x,y,2));cutters.append(cyl(2.5,10,x,y,6))
    cutters.append(cyl(6,10,W/2-9,0,19,(1,0,0)))
    return cut_many(shell,cutters),None
def saddle(b):
    # split bearing support: annular profile extruded along X, base foot, slit, bolt paths.
    R=24 if b else 22; r=13; L=36 if b else 30
    s=cyl(R,L,-L/2,0,29,(1,0,0)).fuse(box(66,58,10))
    # two shoulders connect clamp barrel to base, plus opposed pinch ears.
    s=s.fuse(box(L,30,15,z=8),box(L,44,9,z=47))
    cuts=[cyl(r,L,-L/2,0,29,(1,0,0)),box(L,3,28,z=29)]
    # two transverse blind counterbored clamp fastener positions outside the bore
    for x in (-L/2+6,L/2-6):cuts.append(cyl(2.5,44,x,-22,51,(0,1,0)))
    cuts += [cyl(2.5,10,x,y) for x in (-25,25) for y in (-21,21)]
    return cut_many(s,cuts),None

BUILDERS=[plate,clevis,collar,link,reducer,sweep,sink,enclosure,saddle]
def checked(shape,expected,key):
    assert shape.isValid() and len(shape.Solids())==1,(key,'invalid or disconnected')
    v=shape.Volume();assert v>0 and shape.Center().Length<500
    if expected is not None:assert abs(v-expected)<.005,(key,v,expected)
    return {'volume':round(v,6),'mass':round(v*.0027,6),'centroid':[round(x,6) for x in shape.Center().toTuple()],'analyticVolume':round(expected,6) if expected is not None else None}
def orth(shape,section_y):
    bb=shape.BoundingBox();view=[paths(shape,d,x) for d,x in [((0,0,1),(1,0,0)),((0,-1,0),(1,0,0)),((1,0,0),(0,1,0)),((1,-1,1),(1,1,0))]]
    sections=[]
    if section_y is not None:
        for f in shape.intersect(cq.Face.makePlane(1000,1000,cq.Vector(0,section_y,0),cq.Vector(0,-1,0))).Faces():
            if f.Area()<1e-6:continue
            rings=[]
            for wire in [f.outerWire(),*f.innerWires()]:
                pts,_=wire.sample(.02);rings.append('M'+'L'.join(n(p.x)+','+n(p.z) for p in pts)+'Z')
            sections.append(''.join(rings))
    return {'bounds':[round(x,3) for x in (bb.xmin,bb.xmax,bb.ymin,bb.ymax,bb.zmin,bb.zmax)],'views':view[:3],'section':sections,'sectionY':section_y}
def export(shape,path):
    cq.exporters.export(shape,str(path),exportType='STEP')
    path.write_text('\n'.join(x.rstrip() for x in path.read_text().splitlines())+'\n')
    r=cq.importers.importStep(str(path)).val()
    assert r.isValid() and abs(r.Volume()-shape.Volume())<.001 and (r.Center()-shape.Center()).Length<.0001
    return hashlib.sha256(path.read_bytes()).hexdigest()
def measure(shape,i,revision):
    b=shape.BoundingBox();V=cq.Vector
    # Geometry probes validate the dimension from the actual generated solid.
    if i==0:
        w=90 if revision else 80;x=w/2-10
        for xx in [-x,x]:
            assert not shape.isInside(V(xx,15,4)) and shape.isInside(V(xx+3,15,4))
        return 2*x
    if i==1:
        gap=28 if revision else 22
        for x in [-gap/2,gap/2]:
            sign=1 if x>0 else -1
            assert not shape.isInside(V(x-sign*.1,0,20)) and shape.isInside(V(x+sign*.1,0,20))
        return gap
    if i==2:return b.zmax-b.zmin
    if i==3:
        distance=68 if revision else 56
        assert not shape.isInside(V(distance,0,6)) and shape.isInside(V(distance,7,6))
        assert not shape.isInside(V(0,0,6)) and shape.isInside(V(0,9,6))
        return distance
    if i==4:return b.zmax-6
    if i==5:return b.zmax
    if i==6:
        faces=shape.intersect(cq.Face.makePlane(500,500,V(0,0,10),V(0,0,1))).Faces()
        return len(faces)
    if i==7:return b.xlen
    if i==8:
        lengths=[f.BoundingBox().xlen for f in shape.Faces() if f.geomType()=='CYLINDER' and f.BoundingBox().xlen>20]
        return max(lengths)
    raise ValueError(i)
def main():
    data={};sections=[0,0,0,0,0,0,0,0,0]
    for i,builder in enumerate(BUILDERS):
        key=f'P{i+1:02}';a,va=builder(False);b,vb=builder(True)
        states=[checked(a,va,key+'A'),checked(b,vb,key+'B')]
        expected_measure=[(60,70),(22,28),(36,42),(56,68),(64,80),(48,54),(14,16),(90,102),(30,36)][i]
        for j,shape in enumerate([a,b]):
            actual=measure(shape,i,bool(j));assert abs(actual-expected_measure[j])<.001,(key,j,actual)
            states[j]['measurement']=round(actual,6)
        assert abs(states[0]['volume']-states[1]['volume'])>.01 or any(abs(x-y)>.01 for x,y in zip(states[0]['centroid'],states[1]['centroid'])) or key=='P02'
        # Single baseline reference STEP; both revisions actually built. No answer exposed by preview.
        target=OUT/(key.lower()+'.step');sha=export(a,target)
        temp=OUT/(key.lower()+'-revision-check.step');export(b,temp);temp.unlink()
        data[key]={'states':states,'geometry':orth(a,sections[i]),'step':target.name,'sha256':sha}
        print(key,states,flush=True)
    # Split data into bounded modules for browser and publication.
    for i in range(3):
        subset=dict(list(data.items())[i*3:(i+1)*3])
        (ROOT/'Upload_1'/f'project-geometry-{i+1}.js').write_text('window.PROJECT_GEOMETRY=Object.assign(window.PROJECT_GEOMETRY||{},'+json.dumps(subset,separators=(',',':'))+');\n')
if __name__=='__main__':main()
