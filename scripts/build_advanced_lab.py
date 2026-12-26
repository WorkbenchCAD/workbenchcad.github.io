#!/usr/bin/env python3
"""Generate original advanced-lab B-reps, exact HLR views and mass targets.

Optional authoring tool: CadQuery 2.7.0 / OCP. CI serves committed artifacts
without installing CAD software. Regenerate in an isolated free local environment.
All geometry dimensions in mm. All parts are educational, not production designs.
"""
import json, math, html, hashlib, re, sys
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

def enclosure(config=0):
    """Drafted open case, strengthening rib, and four chamfered blind-hole posts.
    OCC shell operation independently checked against a constant normal offset.
    Explicit cavity B-rep used for reliable Boolean fusions after the shell.
    """
    W,D,H,T = (84,58,26,3) if config==0 else (96,64,32,3.5)
    rib_on=config!=2
    angle=math.radians(5); m=math.tan(angle); k=T/math.cos(angle)
    def size(z,offset): return W-2*(m*z+offset),D-2*(m*z+offset)
    def integrate(w,d,z0,z1):
        return w*d*(z1-z0)-m*(w+d)*(z1*z1-z0*z0)+4*m*m/3*(z1**3-z0**3)
    shell_v=integrate(W,D,0,H)-integrate(W-2*k,D-2*k,T,H)
    # Independently verify the shell feature itself (normal wall offset, bottom floor).
    shell_feature=cq.Workplane('XY').rect(W,D).extrude(H,taper=5).faces('>Z').shell(-T).val()
    assert shell_feature.isValid() and math.isclose(shell_feature.Volume(),shell_v,abs_tol=.001)
    outer=cq.Solid.makeLoft([rect(W,D,0),rect(*size(H,0),H)],True)
    cavity=cq.Solid.makeLoft([rect(*size(T,k),T),rect(*size(H+.1,k),H+.1)],True)
    part=outer.cut(cavity).clean()
    assert math.isclose(part.Volume(),shell_v,rel_tol=1e-9)
    # The rib overlaps the floor and inner sidewalls, never the external faces.
    rh=H/2-3; rib_v=0
    if rib_on:
        rib=cq.Workplane('XY',origin=(0,0,T-.1)).rect(W-4,T).extrude(rh+.1).val()
        part=part.fuse(rib).clean()
        rib_v=T*((W-2*k)*rh-m*((T+rh)**2-T*T))
    for x in (-(W/2-14),W/2-14):
        for y in (-(D/2-13),D/2-13):
            post=cq.Workplane('XY',origin=(x,y,T-.1)).circle(5).extrude(10.1).edges('>Z').chamfer(1).val()
            part=part.fuse(post).cut(cyl(2,8,(x,y,T+2))).clean()
    # Four posts: cylinder less 45-degree outer chamfer and blind hole.
    post_v=math.pi*(25*10-(5-1/3)-4*8)
    return part, shell_v+rib_v+4*post_v

# Explicit modeling specifications (not manufacturing tolerances). Same inputs used for the drawing sheet.
PROJECTS=[
 ('WB-A01','flanged-bushing','Flanged bearing bushing',flange,
  ['RADIAL FEATURE SCHEDULE / Z', 'Flange Ø56 × 8, hub Ø32 to Z34.', 'Bore Ø16 from Z0–24; Ø24 from Z24–34.', 'External groove Ø28 at Z14–18 (4 wide).', '6 × Ø5 through flange; Ø44 bolt circle.', 'First hole +X, remaining at 60° intervals.', 'Datum: flange bottom at Z0; axis X=Y=0.', 'Revision: Z34 → 40; groove width 4 → 5;', 'hole Ø5 → Ø6. Other dimensions unchanged.']),
 ('WB-A02','offset-transition','Offset transition duct',duct,
  ['PROFILE STATIONS / XY', 'Z−8 to 0: centered 76 × 56 flange,', 'opening 50 × 30; four Ø5 at (±32, ±22).', 'Z0: outer 60 × 40; inner 50 × 30.', 'Z70: outer 36 × 24; inner 26 × 14;', 'center at X12, Y0; straight between profiles.', 'Z70–76: 52 × 40 flange; 4 × Ø5 at', 'relative (±21, ±15); inner opening 26 × 14.', 'Revision: upper plane Z90, center X20;', 'top flange follows plane; all widths unchanged.']),
 ('WB-A03','swept-elbow','Swept instrument elbow',elbow,
  ['CENTERLINE / XY; Z=0', 'Start (0,0), line to (30,0), then tangent', '90° arc R40, center (30,40), end (70,40).', 'Tangent line to (70,65); pipe Ø20 / Ø14.', 'Both terminal flanges Ø36 × 6, inward.', '4 × Ø4 through each; Ø28 pitch circle.', 'First holes along in-plane perpendicular', 'axis; then 90° spacing around pipe axes.', 'Revision: R50; exit straight length 35;', 'entry 30, section, and flanges unchanged.']),
 ('WB-A04','sensor-enclosure','Configurable sensor enclosure',enclosure,
  ['BASE CASE: COMPACT / REV A', 'Bottom 84 × 58; centered at Z0; height 26.',
   'Outer sides draft 5° inward toward +Z.',
   'Shell top open; 3 normal walls and floor.',
   'Transverse rib centered Y0, 3 wide;',
   'extends wall-to-wall, 10 above floor.',
   '4 × Ø10 posts, 10 high, at (±28, ±16).',
   'Each post: 1 × 45° outer top chamfer;',
   'Ø4 blind hole 8 deep from top.',
   'Tall/Service: see configuration table.'])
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
    out.append('<text x="710" y="466" font-size="14" font-weight="bold">READING THE DRAWING</text><text x="710" y="491" font-size="13">Solid: visible edges. Dashed: hidden edges.</text><text x="710" y="514" font-size="13">Top, front and right share the same scale.</text><text x="710" y="537" font-size="13">Dimensions in mm; use schedule, not screen scale.</text><text x="710" y="560" font-size="13">Isometric view is reference only. See section sheet for internal details.</text><text x="710" y="583" font-size="13">Nominal geometry for CAD practice; not for fabrication.</text>')
    out.append(f'<path d="M12 666H1188M690 666V768M950 666V768M690 717H1188" stroke="#203449" fill="none"/><text x="30" y="696" font-size="14">PART NAME</text><text x="30" y="730" font-size="26" font-weight="bold">{html.escape(title)}</text><text x="710" y="693" font-size="13">DRAWING NO. / REV</text><text x="710" y="712" font-size="17" font-weight="bold">{pid} / A</text><text x="968" y="693" font-size="13">UNITS / SHEET</text><text x="968" y="712" font-size="16">mm / 1 of 2</text><text x="710" y="740" font-size="13">PROJECTION</text><text x="710" y="760" font-size="16">Third-angle layout</text><text x="968" y="740" font-size="13">SCALE</text><text x="968" y="760" font-size="16">Reference / NTS</text></g></svg>')
    return ''.join(out)

def svg_section(shape,pid,title):
    """Removed section (planar solid intersection, not projected silhouette).
    Exact faces from B-rep intersection; display outlines deflected <=.02 mm.
    Unambiguous cutting-plane locator, section lining and feature leaders.
    """
    mode='xy' if pid=='WB-A03' else 'xz'
    offset=16 if pid=='WB-A04' else 0
    normal=(0,0,1) if mode=='xy' else (0,-1,0)
    pt=(0,0,0) if mode=='xy' else (0,offset,0)
    sec=shape.intersect(cq.Face.makePlane(300,300,cq.Vector(*pt),cq.Vector(*normal)))
    faces=sec.Faces(); assert faces and sum(f.Area() for f in faces)>0
    def uv(v): return (v.x,v.y if mode=='xy' else v.z)
    contours=[]
    for f in faces:
        rings=[]
        for wire in [f.outerWire()]+list(f.innerWires()):
            points,_=wire.sample(.02)
            assert len(points)>=3,(pid,wire.Length())
            rings.append([uv(p) for p in points])
        contours.append(rings)
    coords=[p for rings in contours for ring in rings for p in ring]
    xmin,xmax=min(x for x,y in coords),max(x for x,y in coords)
    ymin,ymax=min(y for x,y in coords),max(y for x,y in coords)
    sc=min(6.2,420/(xmax-xmin),340/(ymax-ymin))
    tx=340-(xmin+xmax)/2*sc; ty=310+(ymin+ymax)/2*sc
    def xy(u,v): return tx+u*sc,ty-v*sc
    def path(points):
        pixels=[xy(x,y) for x,y in points]
        return 'M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in pixels)+' Z'
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 780" role="img" aria-labelledby="title desc">',f'<title id="title">{pid} — removed section A-A</title><desc id="desc">Hatched regions are the planar intersection of the original CAD solid with the labeled cutting plane. Direct feature annotations and locating view.</desc>',
      '<rect width="1200" height="780" fill="white"/><rect x="12" y="12" width="1176" height="756" fill="none" stroke="#203449" stroke-width="2"/>',
      '<defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#718494" stroke-width=".75"/></pattern><marker id="ar" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto-start-reverse"><path d="M0 0L6 3.5L0 7Z" fill="#304c63"/></marker></defs>',
      '<g font-family="Arial,sans-serif" fill="#203449"><text x="30" y="43" font-weight="bold" font-size="21">WORKBENCH CAD · INTERNAL GEOMETRY</text><text x="1170" y="43" font-size="14" text-anchor="end">EDUCATIONAL PART · REV A</text><path d="M20 57H1180" stroke="#8ba2b7"/>',
      '<text x="340" y="91" text-anchor="middle" font-size="20" font-weight="bold">REMOVED SECTION A–A</text>']
    for rings in contours:
        svg.append('<path fill="url(#hatch)" fill-rule="evenodd" stroke="#152c42" stroke-width="1.7" stroke-linejoin="round" d="'+' '.join(path(ring) for ring in rings)+'"/>')
    def line(x1,y1,x2,y2,extra=''):
        svg.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="#304c63" stroke-width="1" {extra}/>')
    def label(x,y,txt,anchor='start'):
        svg.append(f'<text x="{x:.2f}" y="{y:.2f}" font-size="14" text-anchor="{anchor}" stroke="white" stroke-width="3" paint-order="stroke">{html.escape(txt)}</text>')
    def leader(u,v,lx,ly,txt,side='right'):
        x,y=xy(u,v)
        end=lx-6 if side=='right' else lx+6
        line(end,ly+4,x,y,'marker-end="url(#ar)"'); label(lx,ly,txt,'start' if side=='right' else 'end')
    def hdim(a,b,v,txt,dy=0):
        x1,y1=xy(a,v);x2,y2=xy(b,v);yy=y1+dy
        if dy: line(x1,y1,x1,yy);line(x2,y2,x2,yy)
        line(x1,yy,x2,yy,'marker-start="url(#ar)" marker-end="url(#ar)"');label((x1+x2)/2,yy-5,txt,'middle')
    def vdim(a,b,u,txt,dx=0):
        x1,y1=xy(u,a);x2,y2=xy(u,b);xx=x1+dx
        if dx: line(x1,y1,xx,y1);line(x2,y2,xx,y2)
        line(xx,y1,xx,y2,'marker-start="url(#ar)" marker-end="url(#ar)"');label(xx+7,(y1+y2)/2+4,txt)
    def centerline(u1,v1,u2,v2):
        a=xy(u1,v1);b=xy(u2,v2);line(*a,*b,'stroke-dasharray="12 4 3 4"')
    if pid=='WB-A01':
        centerline(0,-4,0,38)
        hdim(-8,8,9,'Ø16'); hdim(-12,12,31,'Ø24')
        leader(14,16,520,240,'Ø28 RELIEF'); vdim(14,18,16,'4',25)
        vdim(0,24,28,'24',35); leader(-24.5,5,120,523,'6 × Ø5 THRU')
        notes=['Cutting plane: Y = 0, through the axis','and two flange holes.','The bore opens through both ends.','Groove reduces the hub radius by 2.','All dimensions nominal, in mm.']
    elif pid=='WB-A02':
        hdim(-25,25,-3,'50'); hdim(-1,25,74,'26')
        leader(30,0,505,500,'60 × 40 OUTER @ Z0')
        vdim(-8,0,38,'8',24);vdim(70,76,38,'6',24)
        leader(29,70,505,206,'36 × 24 OUTER @ Z70')
        notes=['Cutting plane: Y = 0, through both','rectangular profile centers.','Internal passage is open end-to-end.','Profiles offset 5 in their own planes.','Both walls follow straight generators.']
    elif pid=='WB-A03':
        centerline(0,0,30,0);centerline(70,40,70,65)
        cx,cy=xy(30,40);sx,sy=xy(30,0);ex,ey=xy(70,40)
        svg.append(f'<path d="M{sx},{sy} A{40*sc},{40*sc} 0 0 0 {ex},{ey}" fill="none" stroke="#304c63" stroke-dasharray="12 4 3 4"/>')
        leader(30+40/math.sqrt(2),40-40/math.sqrt(2),490,410,'R40 CENTERLINE')
        leader(10,10,80,225,'Ø20 OUTER');leader(16,-7,80,542,'Ø14 BORE')
        vdim(59,65,88,'6',18)
        leader(86,62,560,205,'OUTLET FLANGE')
        notes=['Cutting plane: Z = 0, through the','sweep centerline and terminal axes.','R40 is the path radius, not the outside radius.','Tube follows the tangent centerline.','Terminal bores remain open.']
    else:
        centerline(-28,-3,-28,15);centerline(28,-3,28,15)
        vdim(0,3,42,'3',14)
        leader(32.5,12.5,380,218,'1 × 45° CHAMFER')
        leader(30,10,562,310,'Ø4 BLIND × 8')
        leader(-42+20*math.tan(math.radians(5)),20,78,190,'5° DRAFT')
        leader(39,22,560,135,'3 NORMAL WALL')
        vdim(3,13,-33,'10',-28)
        notes=['Cutting plane: Y = +16, through two posts.','Open top; 3 mm floor and normal walls.','Post bores stop 2 mm above the floor.','Central rib lies outside this cutting plane.','See orthographic sheet and configuration table.']
    # Locator is an actual HLR projection in the perpendicular view.
    direction=(0,-1,0) if mode=='xy' else (0,0,1)
    _,vis,b=paths(shape,direction,(1,0,0))
    ls=min(3.5,310/max(b.xlen,1),220/max(b.ylen,1))
    lx=930-(b.xmin+b.xmax)/2*ls;ly=215+(b.ymin+b.ymax)/2*ls
    svg.append('<rect x="690" y="73" width="480" height="575" fill="#f6f8fa" stroke="#b5c3cf"/><text x="710" y="102" font-size="16" font-weight="bold">CUTTING PLANE LOCATOR</text>')
    svg.append(f'<g transform="translate({lx} {ly}) scale({ls} {-ls})" fill="none" stroke="#152c42" stroke-width="{1.3/ls}">')
    for v in vis: svg.append('<path d="'+v+'"/>')
    svg.append('</g>')
    yy=ly-offset*ls;xa=lx+b.xmin*ls-28;xb=lx+b.xmax*ls+28
    line(xa,yy,xb,yy,'stroke-dasharray="15 5 3 5" stroke-width="2"')
    # Direction arrows indicate view toward +Y or toward -Z respectively.
    dy=26 if mode=='xy' else -26
    for xx in (xa,xb):
        line(xx,yy,xx,yy+dy,'marker-end="url(#ar)"')
        label(xx,yy+dy+(18 if dy>0 else -7),'A','middle')
    svg.append(f'<text x="930" y="364" font-size="13" text-anchor="middle">{"FRONT VIEW" if mode=="xy" else "TOP VIEW"} · CUT A–A</text>')
    svg.append('<text x="710" y="407" font-size="16" font-weight="bold">SECTION INTERPRETATION</text>')
    for i,n in enumerate(notes):svg.append(f'<text x="710" y="{437+25*i}" font-size="14">{html.escape(n)}</text>')
    svg.append('<text x="710" y="590" font-size="13">Hatched: material intersected by the plane.</text><text x="710" y="613" font-size="13">Blank: void. Beyond-plane geometry omitted.</text><text x="30" y="600" font-size="13">Removed section: only material on the cutting plane is shown.</text><text x="30" y="623" font-size="13">Use with sheet 1. Do not measure the display; dimensions govern.</text>')
    svg.append(f'<path d="M12 666H1188M690 666V768M950 666V768M690 717H1188" stroke="#203449" fill="none"/><text x="30" y="696" font-size="14">PART NAME / INTERNAL DETAIL</text><text x="30" y="730" font-size="24" font-weight="bold">{html.escape(title)}</text><text x="710" y="693" font-size="13">DRAWING NO. / REV</text><text x="710" y="712" font-size="17" font-weight="bold">{pid} / A</text><text x="968" y="693" font-size="13">UNITS / SHEET</text><text x="968" y="712" font-size="16">mm / 2 of 2</text><text x="710" y="740" font-size="13">VIEW TYPE</text><text x="710" y="760" font-size="16">Removed section</text><text x="968" y="740" font-size="13">SCALE</text><text x="968" y="760" font-size="16">Reference / NTS</text></g></svg>')
    return ''.join(svg)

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
        for rev in range(3 if pid=="WB-A04" else 2):
            shape,expected=build(rev if pid=="WB-A04" else bool(rev))
            assert shape.isValid() and len(shape.Solids())==1, (pid,rev,'invalid or multiple solids')
            volume=shape.Volume()
            assert math.isclose(volume,expected,rel_tol=1e-7,abs_tol=.001),(pid,rev,volume,expected)
            stage='abc'[rev]
            filename=f'{slug}-{stage}.step'; target=OUT/filename
            if not ('--keep-step' in sys.argv and target.exists()):
                cq.exporters.export(shape,str(target),exportType='STEP')
            read=cq.importers.importStep(str(target)).val()
            assert read.isValid() and len(read.Solids())==1 and math.isclose(read.Volume(),volume,rel_tol=1e-7)
            assert (read.Center()-shape.Center()).Length<.0001
            c=shape.Center()
            stages.append(dict(stage=stage,volume=round(volume,5),analyticVolume=round(expected,5),mass=round(volume*DENSITY,5),centroid=[round(x,5) for x in c.toTuple()],step=filename,sha256=hashlib.sha256(target.read_bytes()).hexdigest()))
            if not rev:
                drawing=svg_drawing(shape,pid,title,notes)
                (OUT/f'{slug}.svg').write_text(drawing)
                (OUT/f'{slug}-preview.svg').write_text(preview(shape,title))
                (OUT/f'{slug}-section.svg').write_text(svg_section(shape,pid,title))
            print(pid,stage,'volume',volume,'mass',volume*DENSITY,'centroid',c.toTuple(), 'STEP',target.stat().st_size)
        result[pid]=dict(slug=slug,title=title,stages=stages,drawing=f'{slug}.svg',section=f'{slug}-section.svg')
    (ROOT/'Upload_1'/'advanced-data.js').write_text('/* Generated by scripts/build_advanced_lab.py. */\nwindow.WB_ADVANCED_GEOMETRY = '+json.dumps(result,indent=2)+';\n')
if __name__=='__main__':
    main()
