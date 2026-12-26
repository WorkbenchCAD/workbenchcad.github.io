#!/usr/bin/env python3
"""Generate original advanced-lab B-reps, exact HLR views and mass targets.

Optional authoring tool: CadQuery 2.7.0 / OCP. CI serves committed artifacts
without installing CAD software. Regenerate in an isolated free local environment.
All geometry dimensions in mm. All parts are educational, not production designs.
"""
import json, math, html, hashlib, re
from pathlib import Path
import cadquery as cq
from cadquery.occ_impl.exporters import svg as cq_svg
from cadquery.occ_impl.exporters.svg import getPaths
# HLR polylines: 0.02 mm maximum chordal deflection (drawing only).
cq_svg.DISCRETIZATION_TOLERANCE = 0.02
from OCP.HLRBRep import HLRBRep_Algo, HLRBRep_HLRToShape
from OCP.HLRAlgo import HLRAlgo_Projector
from OCP.gp import gp_Ax2, gp_Pnt, gp_Dir
from OCP.BRepLib import BRepLib

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'Upload_1'/'learn'/'advanced-modeling-lab'
DENSITY = .0027

def cyl(r, h, pos=(0,0,0), direction=(0,0,1)):
    return cq.Solid.makeCylinder(r,h,cq.Vector(*pos),cq.Vector(*direction))

def rect(w,h,z,x=0):
    return cq.Workplane('XY',origin=(x,0,z)).rect(w,h).val()

def flange(rev=False):
    L, groove, hole = (40,5,6) if rev else (34,4,5)
    outside = cq.Workplane('XZ').polyline([(0,0),(28,0),(28,8),(16,8),(16,L),(0,L)]).close().revolve(360,(0,0),(0,1)).val()
    bore = cq.Workplane('XZ').polyline([(0,0),(8,0),(8,24),(12,24),(12,L),(0,L)]).close().revolve(360,(0,0),(0,1)).val()
    relief = cq.Workplane('XZ').polyline([(14,14),(17,14),(17,14+groove),(14,14+groove)]).close().revolve(360,(0,0),(0,1)).val()
    part = outside.cut(bore).cut(relief)
    for i in range(6):
        a=i*math.pi/3
        part=part.cut(cyl(hole/2,8,(22*math.cos(a),22*math.sin(a),0)))
    v=math.pi*(28**2*8 +16**2*(L-8)-8**2*24-12**2*(L-24)-(16**2-14**2)*groove-6*(hole/2)**2*8)
    return part.clean(),v

def duct(rev=False):
    L, dx = (90,20) if rev else (70,12)
    upper=(36,24); base=(60,40)
    outer=cq.Solid.makeLoft([rect(*base,0),rect(*upper,L,dx)],True)
    inner=cq.Solid.makeLoft([rect(50,30,0),rect(26,14,L,dx)],True)
    low=cq.Workplane('XY',origin=(0,0,-8)).rect(76,56).extrude(8).val()
    high=cq.Workplane('XY',origin=(dx,0,L)).rect(52,40).extrude(6).val()
    part=outer.fuse(low,high).cut(inner)
    part=part.cut(cq.Workplane('XY',origin=(0,0,-8)).rect(50,30).extrude(8).val())
    part=part.cut(cq.Workplane('XY',origin=(dx,0,L)).rect(26,14).extrude(6).val())
    for x in (-32,32):
        for y in (-22,22): part=part.cut(cyl(2.5,8,(x,y,-8)))
    for x in (-21,21):
        for y in (-15,15): part=part.cut(cyl(2.5,6,(dx+x,y,L)))
    def integral(w,h,W,H): return L*(w*h+(w*(H-h)+h*(W-w))/2+(W-w)*(H-h)/3)
    v=integral(60,40,36,24)-integral(50,30,26,14)+8*(76*56-50*30-4*math.pi*2.5**2)+6*(52*40-26*14-4*math.pi*2.5**2)
    return part.clean(),v

def elbow(rev=False):
    R, exit_len = (50,35) if rev else (40,25)
    p0=cq.Vector(0,0,0); p1=cq.Vector(30,0,0)
    p2=cq.Vector(30+R,R,0); p3=cq.Vector(30+R,R+exit_len,0)
    pm=cq.Vector(30+R/math.sqrt(2),R-R/math.sqrt(2),0)
    path=cq.Wire.assembleEdges([cq.Edge.makeLine(p0,p1),cq.Edge.makeThreePointArc(p1,pm,p2),cq.Edge.makeLine(p2,p3)])
    out=cq.Workplane('YZ').circle(10).sweep(path).val()
    inside=cq.Workplane('YZ').circle(7).sweep(path).val()
    ends=[((0,0,0),(1,0,0)),((30+R,R+exit_len-6,0),(0,1,0))]
    part=out
    for pos,dir in ends: part=part.fuse(cyl(18,6,pos,dir))
    part=part.cut(inside)
    for pos,dir in ends:
        for i in range(4):
            a=i*math.pi/2; u=14*math.cos(a); z=14*math.sin(a)
            base=(pos[0],pos[1]+u,z) if dir[0] else (pos[0]+u,pos[1],z)
            part=part.cut(cyl(2,6,base,dir))
    v=math.pi*(10**2-7**2)*(30+R*math.pi/2+exit_len)+2*math.pi*(18**2-10**2)*6-8*math.pi*2**2*6
    return part.clean(),v

# Explicit modeling specifications (not manufacturing tolerances). Same inputs used for the drawing sheet.
PROJECTS=[
 ('WB-A01','flanged-bushing','Flanged bearing bushing',flange,
  ['RADIAL FEATURE SCHEDULE / Z', 'Flange Ø56 × 8, hub Ø32 to Z34.', 'Bore Ø16 from Z0–24; Ø24 from Z24–34.', 'External groove Ø28 at Z14–18 (4 wide).', '6 × Ø5 through flange; Ø44 bolt circle.', 'First hole +X, remaining at 60° intervals.', 'Datum: flange bottom at Z0; axis X=Y=0.', 'Revision: Z34 → 40; groove width 4 → 5;', 'hole Ø5 → Ø6. Other dimensions unchanged.']),
 ('WB-A02','offset-transition','Offset transition duct',duct,
  ['PROFILE STATIONS / XY', 'Z−8 to 0: centered 76 × 56 flange,', 'opening 50 × 30; four Ø5 at (±32, ±22).', 'Z0: outer 60 × 40; inner 50 × 30.', 'Z70: outer 36 × 24; inner 26 × 14;', 'center at X12, Y0; straight between profiles.', 'Z70–76: 52 × 40 flange; 4 × Ø5 at', 'relative (±21, ±15); inner opening 26 × 14.', 'Revision: upper plane Z90, center X20;', 'top flange follows plane; all widths unchanged.']),
 ('WB-A03','swept-elbow','Swept instrument elbow',elbow,
  ['CENTERLINE / XY; Z=0', 'Start (0,0), line to (30,0), then tangent', '90° arc R40, center (30,40), end (70,40).', 'Tangent line to (70,65); pipe Ø20 / Ø14.', 'Both terminal flanges Ø36 × 6, inward.', '4 × Ø4 through each; Ø28 pitch circle.', 'First holes along in-plane perpendicular', 'axis; then 90° spacing around pipe axes.', 'Revision: R50; exit straight length 35;', 'entry 30, section, and flanges unchanged.'])
]

def paths(shape,direction,xdir):
    algo=HLRBRep_Algo(); algo.Add(shape.wrapped)
    algo.Projector(HLRAlgo_Projector(gp_Ax2(gp_Pnt(),gp_Dir(*direction),gp_Dir(*xdir))))
    algo.Update(); algo.Hide()
    hlr=HLRBRep_HLRToShape(algo)
    def native(parts):
        out=[]
        for p in parts:
            if not p.IsNull():
                BRepLib.BuildCurves3d_s(p,1e-7); out.append(cq.Shape(p))
        return out
    vis=native([hlr.VCompound(),hlr.Rg1LineVCompound(),hlr.OutLineVCompound()])
    hid=native([hlr.HCompound(),hlr.OutLineHCompound()])
    hidden,visible=getPaths(vis,hid)
    def compact(p):
        return re.sub(r"-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?", lambda m: f"{float(m.group()):.3f}".rstrip("0").rstrip("."), p)
    hidden,visible=([compact(p) for p in hidden],[compact(p) for p in visible])
    bb=cq.Compound.makeCompound(vis+hid).BoundingBox()
    return hidden,visible,bb

def svg_drawing(shape,pid,title,notes):
    """Aligned orthographic projections using fixed axes and a shared scale.
    HLR curves derive from solid, not generated raster artwork. Overall axes
    dimensions are annotated; coordinate notes fully define individual features.
    """
    views=[('TOP',(0,0,1),(1,0,0)),('FRONT',(0,-1,0),(1,0,0)),('RIGHT',(1,0,0),(0,1,0)),('ISOMETRIC',(1,-1,1),(1,1,0))]
    projs=[paths(shape,d,x) for _,d,x in views]
    bb=shape.BoundingBox()
    scale=min(3.1,230/max(bb.xlen,bb.ylen,bb.zlen))
    # Align the X coordinate in top/front and the Z coordinate in front/right.
    origin_x=205-(bb.xmin+bb.xmax)/2*scale
    origin_z=525+(bb.zmin+bb.zmax)/2*scale
    origin_y=215+(bb.ymin+bb.ymax)/2*scale
    right_x=525-(bb.ymin+bb.ymax)/2*scale
    out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 780" role="img" aria-labelledby="title desc">',f'<title id="title">{pid} {html.escape(title)} — geometry-derived drawing</title>','<desc id="desc">Third-angle view layout with hidden lines, overall dimensions and explicit model-coordinate feature specification.</desc>','<rect width="1200" height="780" fill="white"/><rect x="12" y="12" width="1176" height="756" fill="none" stroke="#203449" stroke-width="2"/>',
    '<defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto-start-reverse"><path d="M0 0L6 3L0 6Z" fill="#334b60"/></marker></defs>',
    '<g font-family="Arial,sans-serif" fill="#203449"><text x="30" y="43" font-size="21" font-weight="bold">WORKBENCH CAD · MODEL DEFINITION</text><text x="1170" y="43" font-size="14" text-anchor="end">ORIGINAL EDUCATIONAL PART · REV A</text><path d="M20 57H1180" stroke="#8ba2b7"/>']
    def line(x1,y1,x2,y2,extra=''):
        out.append(f'<line x1="{x1:.3f}" y1="{y1:.3f}" x2="{x2:.3f}" y2="{y2:.3f}" stroke="#334b60" stroke-width="1" {extra}/>')
    def dim_h(a,b,y,off,tx):
        xa,xb=a*scale+tx,b*scale+tx; yy=y+off
        line(xa,y,xa,yy+4);line(xb,y,xb,yy+4)
        line(xa,yy,xb,yy,'marker-start="url(#arrow)" marker-end="url(#arrow)"')
        out.append(f'<text x="{(xa+xb)/2:.2f}" y="{yy-5:.2f}" text-anchor="middle" font-size="13">{b-a:.3g}</text>')
    def dim_v(a,b,x,off,ty):
        ya,yb=ty-a*scale,ty-b*scale; xx=x+off
        line(x,ya,xx+4,ya);line(x,yb,xx+4,yb)
        line(xx,ya,xx,yb,'marker-start="url(#arrow)" marker-end="url(#arrow)"')
        out.append(f'<text x="{xx+7:.2f}" y="{(ya+yb)/2+4:.2f}" font-size="13">{b-a:.3g}</text>')
    offsets=[(origin_x,origin_y),(origin_x,origin_z),(right_x,origin_z),(0,0)]
    for i,((name,_,_), (hidden,visible,b), (tx,ty)) in enumerate(zip(views,projs,offsets)):
        s=scale
        if i==3:
            s=min(2.8,210/max(b.xlen,b.ylen)); tx=525-(b.xmin+b.xmax)/2*s;ty=215+(b.ymin+b.ymax)/2*s
        out.append(f'<g transform="translate({tx:.5g} {ty:.5g}) scale({s:.6g} {-s:.6g})" fill="none" stroke-linejoin="round">')
        for p in hidden if i!=3 else []: out.append(f'<path d="{p}" stroke="#8b9aa8" stroke-width="{.75/s}" stroke-dasharray="{3.5/s} {2.5/s}"/>')
        for p in visible: out.append(f'<path d="{p}" stroke="#152c42" stroke-width="{1.35/s}"/>')
        out.append('</g>')
        cx=205 if i<2 else 525; cy=77 if i in (0,3) else 389
        out.append(f'<text x="{cx}" y="{cy}" text-anchor="middle" font-size="14" font-weight="bold">{name}</text>')
    dim_h(bb.xmin,bb.xmax,origin_y-bb.ymin*scale,22,origin_x)
    dim_v(bb.ymin,bb.ymax,origin_x+bb.xmax*scale,20,origin_y)
    dim_v(bb.zmin,bb.zmax,right_x+bb.ymax*scale,20,origin_z)
    out.append('<rect x="690" y="72" width="480" height="550" rx="3" fill="#f6f8fa" stroke="#b5c3cf"/><text x="710" y="104" font-size="19" font-weight="bold">DIMENSION &amp; FEATURE SCHEDULE</text>')
    for i,n in enumerate(notes):
        out.append(f'<text x="710" y="{138+28*i}" font-size="{15 if i==0 else 14}" {"font-weight=\"bold\"" if i==0 else ""}>{html.escape(n)}</text>')
    out.append('<text x="710" y="466" font-size="14" font-weight="bold">READING THE DRAWING</text><text x="710" y="491" font-size="13">Solid: visible edges. Dashed: hidden edges.</text><text x="710" y="514" font-size="13">Top, front and right share the same scale.</text><text x="710" y="537" font-size="13">Dimensions in mm; use schedule, not screen scale.</text><text x="710" y="560" font-size="13">Isometric view is reference only. No tolerances specified.</text><text x="710" y="583" font-size="13">Nominal geometry for CAD practice; not for fabrication.</text>')
    out.append(f'<path d="M12 666H1188M690 666V768M950 666V768M690 717H1188" stroke="#203449" fill="none"/><text x="30" y="696" font-size="14">PART NAME</text><text x="30" y="730" font-size="26" font-weight="bold">{html.escape(title)}</text><text x="710" y="693" font-size="13">DRAWING NO. / REV</text><text x="710" y="712" font-size="17" font-weight="bold">{pid} / A</text><text x="968" y="693" font-size="13">UNITS / SHEET</text><text x="968" y="712" font-size="16">mm / 1 of 1</text><text x="710" y="740" font-size="13">PROJECTION</text><text x="710" y="760" font-size="16">Third-angle layout</text><text x="968" y="740" font-size="13">SCALE</text><text x="968" y="760" font-size="16">Reference / NTS</text></g></svg>')
    return ''.join(out)

def preview(shape,title):
    _,visible,b=paths(shape,(1,-1,1),(1,1,0))
    s=min(290/max(b.xlen,1),175/max(b.ylen,1))
    tx=180-(b.xmin+b.xmax)/2*s; ty=109+(b.ymin+b.ymax)/2*s
    strokes=''.join(f'<path d="{p}" stroke="#16455f" stroke-width="{1.5/s}" fill="none"/>' for p in visible)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 218" role="img"><title>{html.escape(title)} — isometric CAD projection</title><rect width="360" height="218" fill="#eef5f8"/><g transform="translate({tx} {ty}) scale({s} {-s})" stroke-linecap="round" stroke-linejoin="round">{strokes}</g></svg>'

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    result={}
    for pid,slug,title,build,notes in PROJECTS:
        stages=[]
        for rev in (False,True):
            shape,expected=build(rev)
            assert shape.isValid() and len(shape.Solids())==1, (pid,rev,'invalid or multiple solids')
            volume=shape.Volume()
            assert math.isclose(volume,expected,rel_tol=1e-7,abs_tol=.001),(pid,rev,volume,expected)
            stage='b' if rev else 'a'
            filename=f'{slug}-{stage}.step'; target=OUT/filename
            cq.exporters.export(shape,str(target),exportType='STEP')
            read=cq.importers.importStep(str(target)).val()
            assert read.isValid() and len(read.Solids())==1 and math.isclose(read.Volume(),volume,rel_tol=1e-7)
            c=shape.Center()
            stages.append(dict(stage=stage,volume=round(volume,5),analyticVolume=round(expected,5),mass=round(volume*DENSITY,5),centroid=[round(x,5) for x in c.toTuple()],step=filename,sha256=hashlib.sha256(target.read_bytes()).hexdigest()))
            if not rev:
                drawing=svg_drawing(shape,pid,title,notes)
                (OUT/f'{slug}.svg').write_text(drawing)
                (OUT/f'{slug}-preview.svg').write_text(preview(shape,title))
            print(pid,stage,'volume',volume,'mass',volume*DENSITY,'centroid',c.toTuple(), 'STEP',target.stat().st_size)
        result[pid]=dict(slug=slug,title=title,stages=stages,drawing=f'{slug}.svg')
    (ROOT/'Upload_1'/'advanced-data.js').write_text('/* Generated by scripts/build_advanced_lab.py. */\nwindow.WB_ADVANCED_GEOMETRY = '+json.dumps(result,indent=2)+';\n')
if __name__=='__main__':
    main()
