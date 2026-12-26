#!/usr/bin/env python3
"""Original grooved guide roller; true tangent arcs, chamfers, revolved relief, stepped bore, patterned holes."""
import math,json,hashlib
from pathlib import Path
import cadquery as cq
from build_engineering_views import paths,n
from build_advanced_lab import preview
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'Upload_1/learn/advanced-modeling-lab'
def make(rev):
    L,g,cb=(50,5,10) if rev else (44,4,8)
    q=math.sqrt(2)
    p=(cq.Workplane('XZ').moveTo(0,0).lineTo(26.5,0).lineTo(28,1.5).lineTo(28,8).lineTo(22,8)
       .threePointArc((22-q,10-q),(20,10)).lineTo(20,L-10)
       .threePointArc((22-q,L-10+q),(22,L-8)).lineTo(28,L-8).lineTo(28,L-1.5).lineTo(26.5,L).lineTo(0,L).close()
       .revolve(360,(0,0),(0,1)).val())
    bore=cq.Workplane('XZ').polyline([(0,0),(6,0),(6,L-cb),(9,L-cb),(9,L),(0,L)]).close().revolve(360,(0,0),(0,1)).val()
    # Construct the torus instead with a circle wire in the global XZ frame; axis at x=0.
    relief=cq.Workplane('XZ').moveTo(20,22).circle(g).revolve(360,(0,0),(0,1)).val()
    p=p.cut(bore).cut(relief)
    for x,y in [(24,0),(0,24),(-24,0),(0,-24)]:p=p.cut(cq.Solid.makeCylinder(2,8,cq.Vector(x,y,0)))
    p=p.clean()
    sharp=math.pi*(28**2*16+20**2*(L-16))
    # Pappus theorem: radial first moment of square minus tangent quarter disk.
    fillet=2*2*math.pi*(84-22*math.pi+8/3)
    chamfer=2*2*math.pi*(1.5**2/2)*(28-1.5/3)
    half_torus=2*math.pi*(math.pi*g*g/2)*(20-4*g/(3*math.pi))
    v=sharp+fillet-chamfer-half_torus-math.pi*(6**2*L+(9**2-6**2)*cb+4*2**2*8)
    return p,v

def sheet(p,section_only=False):
    # Same uniform scale; all unique dimensions reside on sectional sheet.
    scale=4.8
    def view(d,x,tx,ty):
        v,h=paths(p,d,x)
        return f'<g transform="translate({tx} {ty}) scale({scale} {-scale})" fill="none" stroke="#172b3c"><path d="{h}" stroke-width="{.75/scale}" stroke-dasharray="{4/scale} {3/scale}"/><path d="{v}" stroke-width="{1.6/scale}"/></g>'
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 770" role="img" aria-label="Grooved guide roller engineering drawing"><title>WB-A06 · Grooved guide roller</title><rect width="1160" height="770" fill="white"/><rect x="10" y="10" width="1140" height="750" fill="none" stroke="#172b3c" stroke-width="1.6"/><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="#80909a" stroke-width=".7"/></pattern><marker id="arr" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto-start-reverse"><path d="M0 0L7 3L0 6Z" fill="#172b3c"/></marker></defs><g font-family="Arial,sans-serif" fill="#172b3c">']
    def txt(x,y,t,extra=''):
        size='' if "font-size=" in extra else 'font-size="15"'
        svg.append(f'<text x="{x}" y="{y}" {size} {extra}>{t}</text>')
    def line(a,b,c,d,extra=''):svg.append(f'<line x1="{a}" y1="{b}" x2="{c}" y2="{d}" stroke="#172b3c" stroke-width=".9" {extra}/>')
    def lead(x,y,a,b,t):line(x-6,y-4,a,b,'marker-end="url(#arr)"');txt(x,y,t,'paint-order="stroke" stroke="white" stroke-width="4"')
    def dimx(a,b,y,Y,t):
        line(a,y,a,Y+5);line(b,y,b,Y+5);line(a,Y,b,Y,'marker-start="url(#arr)" marker-end="url(#arr)"');txt((a+b)/2,Y-5,t,'text-anchor="middle" paint-order="stroke" stroke="white" stroke-width="3"')
    def dimy(a,b,x,X,t):
        line(x,a,X+4,a);line(x,b,X+4,b);line(X,a,X,b,'marker-start="url(#arr)" marker-end="url(#arr)"');txt(X+8,(a+b)/2+5,t,'paint-order="stroke" stroke="white" stroke-width="3"')
    txt(28,40,'WORKBENCH CAD / PART DEFINITION','font-weight="bold" font-size="20"');line(10,55,1150,55)
    if not section_only:
        txt(225,83,'TOP (+Z) · XY','text-anchor="middle" font-weight="bold"')
        txt(225,410,'FRONT (−Y) · XZ','text-anchor="middle" font-weight="bold"')
        txt(570,410,'RIGHT (+X) · YZ','text-anchor="middle" font-weight="bold"')
        svg.append(view((0,0,1),(1,0,0),225,228));svg.append(view((0,-1,0),(1,0,0),225,654));svg.append(view((1,0,0),(0,1,0),570,654))
        line(72,228,378,228,'stroke-dasharray="12 4 2 4"');line(225,82,225,374,'stroke-dasharray="12 4 2 4"')
        for x in [72,378]:line(x,248,x,228,'marker-end="url(#arr)"');txt(x,264,'A','text-anchor="middle"')
        txt(810,105,'SECTION A–A ON SHEET 2','font-weight="bold"')
        txt(810,140,'Dimensions and internal features');txt(810,162,'are defined on the section sheet.')

        txt(810,287,'Third-angle arrangement');txt(810,311,'Visible: solid / Hidden: dashed')
        txt(810,335,'Nominal geometry; not for fabrication')
    else:
        txt(400,83,'REMOVED SECTION A–A · Y = 0','font-weight="bold" text-anchor="middle"')
        sc=9;tx=400;ty=600
        xy=lambda x,z:(tx+x*sc,ty-z*sc)
        faces=p.intersect(cq.Face.makePlane(200,200,cq.Vector(),cq.Vector(0,-1,0))).Faces()
        for face in faces:
            rings=[]
            for wire in [face.outerWire(),*face.innerWires()]:
                points,_=wire.sample(.02);rings.append('M'+'L'.join(n(xy(v.x,v.z)[0])+','+n(xy(v.x,v.z)[1]) for v in points)+'Z')
            svg.append('<path d="'+''.join(rings)+'" fill="url(#hatch)" fill-rule="evenodd" stroke="#172b3c" stroke-width="1.8"/>')
        line(400,130,400,622,'stroke-dasharray="12 4 2 4"')
        dimx(*[xy(x,42.5)[0] for x in (-28,28)],217.5,136,'2X Ø56')
        dimy(204,600,148,90,'44')
        dimy(528,600,148,110,'2X 8')
        # Radial dimension callouts are uniquely stated, without radius/diameter duplicates.
        lead(735,280,*xy(26.5,44),'2X 1.5 × 45°')
        lead(735,341,*xy(20,31),'Ø40 WEB')
        lead(735,390,*xy(16,22),'R4 REVOLVED RELIEF')
        dimy(402,600,652,710,'22')
        lead(735,455,*xy(22-math.sqrt(2),10-math.sqrt(2)),'2X R2 TANGENT')
        lead(770,511,*xy(22,4),'4X Ø4 THRU LOWER FLANGE')
        txt(770,535,'Ø48 PCD · 90° equal spacing')
        txt(770,557,'First hole on +X')
        dimx(319,481,204,174,'Ø18 COUNTERBORE')
        dimy(204,276,319,336,'8 DEEP')
        dimx(346,454,465,465,'Ø12 THRU')
        txt(27,644,'Z = 0 at bottom; centerline X = Y = 0; all diameters coaxial unless located by bolt circle.','font-size="13"')
    line(10,676,1150,676);line(700,676,700,760);line(930,676,930,760)
    txt(28,704,'GROOVED GUIDE ROLLER','font-weight="bold" font-size="21"');txt(28,739,'Aluminum · uniform density 0.00270 g/mm³ · no unspecified edge treatments','font-size="13"')
    txt(716,704,'WB-A06 / REV A','font-weight="bold"');txt(716,738,'mm / NTS');txt(946,704,'SHEET '+('2' if section_only else '1')+' OF 2','font-weight="bold"');txt(946,738,'Nominal education')
    svg.append('</g></svg>');return ''.join(svg)
def main():
    stages=[]
    for rev in [False,True]:
        p,v=make(rev);assert p.isValid() and len(p.Solids())==1
        assert abs(p.Volume()-v)<.001,(p.Volume(),v)
        stage='b' if rev else 'a';target=OUT/f'grooved-roller-{stage}.step';cq.exporters.export(p,str(target),exportType='STEP')
        target.write_text('\n'.join(line.rstrip() for line in target.read_text().splitlines())+'\n')
        imported=cq.importers.importStep(str(target)).val();assert imported.isValid() and abs(imported.Volume()-v)<.001 and (p.Center()-imported.Center()).Length<.0001
        stages.append(dict(stage=stage,volume=round(p.Volume(),5),analyticVolume=round(v,5),mass=round(p.Volume()*.0027,5),centroid=[round(x,5) for x in p.Center().toTuple()],step=target.name,sha256=hashlib.sha256(target.read_bytes()).hexdigest()))
        if not rev:
            (OUT/'grooved-roller.svg').write_text(sheet(p))
            (OUT/'grooved-roller-section.svg').write_text(sheet(p,True))
            (OUT/'grooved-roller-preview.svg').write_text(preview(p,'Grooved guide roller'))
    d=ROOT/'Upload_1/advanced-data.js';obj=json.JSONDecoder().raw_decode(d.read_text().split('window.WB_ADVANCED_GEOMETRY = ')[1])[0]
    obj['WB-A06']=dict(slug='grooved-roller',title='Grooved guide roller',stages=stages,drawing='grooved-roller.svg',section='grooved-roller-section.svg')
    d.write_text('/* Generated by scripts/build_advanced_lab.py and build_formed_roller.py. */\nwindow.WB_ADVANCED_GEOMETRY = '+json.dumps(obj,indent=2)+';\n');print(stages)
if __name__=='__main__':main()
