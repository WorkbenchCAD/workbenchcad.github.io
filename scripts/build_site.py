#!/usr/bin/env python3
"""Assemble the existing three upload directories into the branded Pages site."""
import argparse
import html
import json
import re
import shutil
import subprocess
import base64
import gzip
import hashlib
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://workbenchcad.github.io'
OLD = 'https://reyyan7062.github.io/workbench-cad/'
NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
PUBLIC_ROOT_FILES = {
    'README.md', 'index.html', 'app.js', 'data.js', 'lessons.js', 'v2.js', 'visual.js', 'project-geometry-1.js', 'project-geometry-2.js', 'project-geometry-3.js', 'project-capstone-data.js', 'project-course.js', 'skills-studio.js', 'academy-data.js', 'academy-visuals.js', 'academy.js', 'engineering.js', 'engineering-views-1.js', 'engineering-views-2.js', 'engineering-views-3.js', 'engineering-views-4.js', 'engineering-views-5.js', 'engineering-views-6.js',
    'style.css', 'sw.js', 'advanced.js', 'advanced-data.js', 'assembly.js', 'assembly-data.js', 'manifest.webmanifest', 'sitemap.xml', 'robots.txt',
    'icon.svg', 'hero-part.svg',
}


def public_path(upload, relative):
    path = relative.as_posix()
    if upload == 'Upload_1':
        # Exact allowlist for original, generated CAD lab assets. No general STEP
        # or SVG upload allowance; private learner files remain rejected.
        lab_files = {f'learn/advanced-modeling-lab/{name}{suffix}' for name in
                     ('flanged-bushing', 'offset-transition', 'swept-elbow', 'sensor-enclosure', 'grooved-roller')
                     for suffix in ('.svg', '-preview.svg', '-section.svg', '-a.step', '-b.step')}
        slide_assets={f'learn/advanced-modeling-lab/guide-slide-{part}{suffix}'
                      for part in ('base','support','rail','carriage') for suffix in ('.svg','.step')}
        slide_assets.update(('learn/advanced-modeling-lab/guide-slide-preview.svg','learn/advanced-modeling-lab/guide-slide-assembly.step'))
        if path in lab_files or path in slide_assets or path == 'learn/advanced-modeling-lab/sensor-enclosure-c.step':
            return True
        return path in PUBLIC_ROOT_FILES or path == 'feedback/index.html' or bool(
            re.fullmatch(r'learn/(?:[a-z0-9-]+/)?index\.html', path))
    if upload in ('Upload_2', 'Upload_3'):
        return bool(re.fullmatch(r'models/(?:[bia]\d{2}(?:v\d+)?/)?index\.html', path))
    return False


def copy_public_source(source, output):
    if source.is_symlink() or not source.is_dir():
        raise ValueError('Unexpected public source directory; owner review required')
    for path in sorted(source.rglob('*')):
        if path.is_symlink():
            raise ValueError('Symlink in public sources; publication blocked')
        if path.is_dir():
            continue
        relative = path.relative_to(source)
        if not path.is_file() or not public_path(source.name, relative):
            raise ValueError('Unexpected file in public sources; publication blocked')
        target = output / relative
        if target.exists():
            raise ValueError('Duplicate public path; publication blocked')
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)


def build(output):
    output.mkdir(parents=True, exist_ok=False)
    for name in ('Upload_1', 'Upload_2', 'Upload_3'):
        copy_public_source(ROOT/name, output)
    # Original course drawings and exact, hash-verified STEP byte streams.
    course = json.loads(subprocess.check_output(['node', str(ROOT/'scripts/render_project_course.cjs')], text=True))
    directory = output/'learn'/'project-course'
    directory.mkdir(exist_ok=True)
    expected = {f'p{i:02}.step' for i in range(1,10)} | {'p10-assembly.step','p10-link.step','p10-pin.step','p10-washer.step'}
    expected_sheets = {f'p{i:02}.svg' for i in range(1,11)} | {'p10-link.svg','p10-pin.svg','p10-washer.svg'}
    packed = {}
    for i in range(1,5):
        shard=json.loads((ROOT/'scripts'/f'project-step-data-{i}.json').read_text())
        if set(shard)&set(packed):
            raise ValueError('Duplicate packed project STEP')
        packed.update(shard)
    if set(packed) != expected or set(course['steps']) != expected or set(course['sheets']) != expected_sheets:
        raise ValueError('Unexpected project asset names')
    for name,item in packed.items():
        raw = gzip.decompress(base64.b64decode(item['gzip'], validate=True))
        if len(raw) > 500000 or not raw.startswith(b'ISO-10303-21;') or hashlib.sha256(raw).hexdigest() != item['sha256'] or item['sha256'] != course['steps'][name]:
            raise ValueError('Unverified project STEP')
        (directory/name).write_bytes(raw)
    for name,svg in course['sheets'].items():
        ET.fromstring(svg)
        (directory/name).write_text(svg)
    # Identical printable engineering sheets for no-JS model routes.
    definitions = json.loads(subprocess.check_output(['node', str(ROOT/'scripts/render_engineering_pages.cjs')], text=True))
    drawing_dir = output/'drawings'
    drawing_dir.mkdir()
    for key, (sheet, _) in definitions.items():
        if not re.fullmatch(r'(?:[BIA]\d{2}(?:V\d+)?|W[AP]\d+-\d+)', key):
            raise ValueError('Invalid drawing ID')
        ET.fromstring(sheet) # fail closed for malformed SVGs
        (drawing_dir/(key.lower()+'.svg')).write_text(sheet)
    for path in (output/'learn'/'advanced-modeling-lab').glob('grooved-roller*.svg'):
        ET.parse(path)
    for path in (output/'models').glob('*/index.html'):
        key = path.parent.name.upper()
        if key not in definitions:
            raise ValueError('Missing engineering model definition')
        sheet, table = definitions[key]
        original = path.read_text()
        replacement = '<h2>Engineering drawing (mm)</h2><div class="drawing engineering-drawing" tabindex="0" role="region" aria-label="Engineering drawing">' + sheet + '</div><p><a class="button" href="/drawings/' + key.lower() + '.svg" download>Download drawing (SVG)</a></p><details><summary>Accessible dimension definition</summary>' + table + '</details>'
        content, count = re.subn(r'<h2>Feature schedule \(mm\)</h2><div class="tablewrap">.*?</table></div>', lambda _: replacement, original, count=1, flags=re.S)
        if count != 1:
            raise ValueError('Missing original model schedule')
        path.write_text(content)
    # Render the same deeper lesson content into static pages for no-JS access.
    source = (ROOT/'Upload_1/lessons.js').read_text()
    def data(name):
        return json.JSONDecoder().raw_decode(source.split('window.'+name+' = ', 1)[1])[0]
    study, tools, modules, refs = (data(n) for n in ('CAD_STUDY','CAD_TOOLS','CAD_MODULES','CAD_REFERENCES'))
    sequence = [k for m in modules for k in m[2].split()]
    if len(sequence) != 40 or len(set(sequence)) != 40 or set(sequence) != set(study):
        raise ValueError('Invalid recommended lesson sequence')
    for i, key in enumerate(sequence):
        path = output/'learn'/key.lower()/'index.html'
        text = path.read_text()
        concept, task, result, mistakes = map(html.escape, study[key])
        row = next(r for r in tools if key in r[1].split())
        equivalents = ''.join(f'<li><strong>{n}:</strong> {html.escape(t)}</li>' for n,t in zip(('SOLIDWORKS','Fusion','Onshape','FreeCAD'),row[2:]))
        links = ''.join(f'<li><a href="{html.escape(u, quote=True)}">{html.escape(t)}</a> — {html.escape(d)}</li>' for t,u,d in refs)
        previous = f'<a class="button" href="/learn/{sequence[i-1].lower()}/">Previous lesson</a>' if i else ''
        following = f'<a class="button primary" href="/learn/{sequence[i+1].lower()}/">Next lesson</a>' if i<len(sequence)-1 else ''
        extra = f'<section class="card study-lesson"><h2>In depth</h2><p>{concept}</p><h2>Equivalent CAD tools</h2><ul>{equivalents}</ul><p>Names and availability vary by version.</p><h2>Hands-on build</h2><p>{task}</p><details><summary>Check your result</summary><p>{result}</p></details><details><summary>Troubleshoot</summary><p>{mistakes}</p></details><p>Nominal exercises; native workflows require verification.</p><div class="row">{previous}{following}</div><details><summary>Software documentation</summary><ul>{links}</ul></details></section>'
        path.write_text(text.replace('<h2>Related models</h2>',extra+'<h2>Related models</h2>'))
    for path in output.rglob('*'):
        if not path.is_file() or path.suffix not in ('.html', '.txt', '.xml'):
            continue
        content = path.read_text().replace(OLD, ORIGIN+'/').replace('/workbench-cad/', '/')
        if path.suffix == '.html':
            title = re.search(r'<title>(.*?)</title>', content).group(1)
            description = re.search(r'<meta name="description" content="([^"]+)"', content).group(1)
            canonical = re.search(r'<link rel="canonical" href="([^"]+)"', content).group(1)
            tags = (f'<meta property="og:title" content="{title}">'
                    f'<meta property="og:description" content="{description}">'
                    f'<meta property="og:url" content="{canonical}">'
                    '<meta property="og:type" content="website">'
                    '<meta property="og:site_name" content="Workbench CAD">'
                    '<meta name="twitter:card" content="summary">')
            content = content.replace('</head>', tags+'</head>')
        path.write_text(content)
    # Derive the sitemap from actual files, including any new public resources.
    ET.register_namespace('', NS)
    sitemap = ET.Element(f'{{{NS}}}urlset')
    for path in sorted(output.rglob('index.html')):
        route = path.parent.relative_to(output).as_posix().strip('.')
        ET.SubElement(ET.SubElement(sitemap, f'{{{NS}}}url'), f'{{{NS}}}loc').text = ORIGIN+'/' + (route+'/' if route else '')
    ET.ElementTree(sitemap).write(output/'sitemap.xml', encoding='utf-8', xml_declaration=True)
    (output/'.nojekyll').touch()
    print(f'Assembled {len(sitemap)} public pages in {output}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    build(parser.parse_args().output.resolve())
