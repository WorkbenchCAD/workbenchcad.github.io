#!/usr/bin/env python3
"""Geometry-authoring check of the original pivot capstone (not a mate solver)."""
import math,json
import cadquery as cq
from build_project_course import ROOT,OUT,clevis,cyl,orth,export,checked
def main():
    fork,_=clevis(False)
    plane=cq.Plane(origin=(-7,0,0),xDir=(0,1,0),normal=(1,0,0))
    link=(cq.Workplane(plane).moveTo(-12,35).lineTo(-12,89).threePointArc((0,101),(12,89)).lineTo(12,35).threePointArc((0,23),(-12,35)).close().extrude(14).val())
    link=link.cut(cyl(7.1,14,-7,0,35,(1,0,0))).cut(cyl(4,14,-7,0,89,(1,0,0))).clean()
    pin=cyl(6.8,48,-23,0,35,(1,0,0)).fuse(cyl(10,4,-27,0,35,(1,0,0))).clean()
    washer=cyl(11,2,-23,0,35,(1,0,0)).cut(cyl(7.1,2,-23,0,35,(1,0,0))).clean()
    right=washer.translate((44,0,0))
    components={};fixed=[fork,pin,washer,right]
    for key,body,area,title in [
      ('link',link,(54*24+math.pi*12**2-math.pi*(7.1**2+4**2))*14,'Pivot link'),
      ('pin',pin,math.pi*(6.8**2*48+10**2*4),'Shoulder pin'),
      ('washer',washer,math.pi*(11**2-7.1**2)*2,'Thrust washer')]:
        metrics=checked(body,area,key)
        name='p10-'+key+'.step'
        components[key]={'title':title,'metrics':metrics,'geometry':orth(body,0),'step':name,'sha256':export(body,OUT/name)}
    poses=[]
    mass=sum(x.Volume() for x in fixed+[link])*.0027
    for angle in [-160,-65,-30,0,30,65,160]:
        moving=link.rotate((0,0,35),(1,0,35),angle)
        bodies=fixed+[moving]
        overlap=sum(a.intersect(b).Volume() for i,a in enumerate(bodies) for b in bodies[i+1:])
        z=sum(a.Center().z*a.Volume() for a in bodies)/sum(a.Volume() for a in bodies)
        poses.append({'angle':angle,'overlap':round(overlap,6),'centroidZ':round(z,6),'mass':round(mass,6)})
    assert all(p['overlap']<1e-6 for p in poses if abs(p['angle'])<=65)
    assert all(p['overlap']>1 for p in poses if abs(p['angle'])==160)
    assembly=cq.Compound.makeCompound(fixed+[link]);sha=export(assembly,OUT/'p10-assembly.step')
    data={'parts':components,'poses':poses,'assembly':'p10-assembly.step','sha256':sha,'geometry':orth(assembly,None),'mass':round(mass,6)}
    (ROOT/'Upload_1/project-capstone-data.js').write_text('window.PROJECT_CAPSTONE='+json.dumps(data,separators=(',',':'))+';\n')
    print(poses)
if __name__=='__main__':main()
