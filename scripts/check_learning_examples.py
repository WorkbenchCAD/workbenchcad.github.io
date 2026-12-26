#!/usr/bin/env python3
"""Optional CadQuery 2.7/Open CASCADE cross-check of original study task geometry.
Not a native CAD GUI rebuild test; no install, network, or output artifacts.
"""
import math
import cadquery as cq

P = math.pi
checked = 0

def check(label, shape, volume, centroid=None):
    global checked
    solid = shape.val() if isinstance(shape, cq.Workplane) else shape
    assert solid.isValid(), label
    assert abs(solid.Volume()-volume)<.001, (label, solid.Volume(), volume)
    if centroid is not None:
        assert (solid.Center()-cq.Vector(*centroid)).Length<.001, (label, solid.Center(), centroid)
    checked += 1

def box(w,d,h,centered=False):
    return cq.Workplane('XY').box(w,d,h,centered=(centered,centered,False))

def hole(x,y,r,h,z=0):
    return cq.Solid.makeCylinder(r,h,cq.Vector(x,y,z))

def holes(shape, centers, r,h):
    for x,y in centers:
        shape=shape.cut(hole(x,y,r,h))
    return shape

for t in (10,15):
    check(f'L03/{t}',holes(box(60,40,t),[(30,20)],5,t),(2400-25*P)*t)
for r in (6,8):
    check(f'L04/{r}',cq.Workplane('XY').circle(15).circle(r).extrude(20),P*(225-r*r)*20)
check('L05/fillet',box(40,30,10).edges('|Z').fillet(3),(1200-4*(9-9*P/4))*10)
check('L05/chamfer',box(40,30,10).edges('|Z').chamfer(3),(1200-4*4.5)*10)
for h in (12,16):
    check(f'L06/{h}',box(50,30,h,True).union(box(20,10,8,True).translate((0,0,h))),1500*h+1600)
for w in (80,100):
    check(f'L07/{w}',holes(box(w,40,8,True),[(s*(w/2-10),0) for s in (-1,1)],4,8),w*40*8-256*P)
for r in (3,4):
    check(f'L09/{r}',holes(box(100,30,6),[(10+i*20,15) for i in range(5)],r,6),18000-5*P*r*r*6)
check('L10',box(50,40,10),20000)
for x in (45,15):
    v=24000-1000*P
    check(f'L13/{x}',holes(box(60,40,10),[(x,20)],10,10),v,((24000*30-1000*P*x)/v,20,5))
check('L14',box(50,30,12).cut(hole(25,15,5,7,5)),50*30*12-175*P)
check('L22',box(20,20,20).intersect(box(20,20,20).translate((18,0,0))),800)
check('L23',box(40,20,10).translate((0,-10,0)),8000,(20,0,5))
check('L25',box(25.4,25.4,25.4),25.4**3)
for top in (30,40):
    check(f'L26/{top}',cq.Workplane('XY').polyline([(-30,0),(30,0),(top/2,25),(-top/2,25)]).close().extrude(8),(60+top)/2*25*8)
for w in (60,70):
    check(f'L27/{w}',cq.Workplane('XY').rect(w,40).rect(w-8,32).extrude(10),(w*40-(w-8)*32)*10)
for depth in (3,5):
    shape=box(50,30,10).cut(hole(25,15,4,10)).cut(hole(25,15,7,depth,10-depth))
    check(f'L28/{depth}',shape,15000-160*P-33*P*depth)
for t in (3,4):
    check(f'L29/{t}',box(60,40,25).faces('>Z').shell(-t),60000-(60-2*t)*(40-2*t)*(25-t))
path=cq.Wire.assembleEdges([cq.Edge.makeCircle(30,cq.Vector(),cq.Vector(0,0,1),0,90)])
profile=cq.Workplane(cq.Plane(origin=(30,0,0),xDir=(1,0,0),normal=(0,1,0))).circle(5)
check('L30/sweep',profile.sweep(path),375*P**2)
check('L30/loft',cq.Workplane('XY').rect(40,30).workplane(offset=40).rect(20,10).loft(ruled=True),40*(1200+4*600+200)/6)
a,b=box(20,20,20),box(20,20,20).translate((10,0,0))
check('L32/union',a.union(b),12000)
check('L32/difference',a.cut(b),4000)
check('L32/intersection',a.intersect(b),4000)
for w in (80,100):
    check(f'L33/{w}',holes(box(w,40,8,True),[(sx*(w/2-15),sy*10) for sx in (-1,1) for sy in (-1,1)],3,8),w*40*8-288*P)
print(f'{checked} course exercise CAD-kernel geometry states passed analytic volume/centroid checks. Native feature history, mates, and drawing behavior not tested.')
