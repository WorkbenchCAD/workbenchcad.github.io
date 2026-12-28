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
    'index.html', 'style.css', 'sw.js', 'academy-data.js', 'academy-visuals.js',
    'academy.js', 'academy-foundations.js', 'academy-projects.js', 'workspace-tools.js', 'course-app.js',
    'manifest.webmanifest', 'robots.txt', 'icon.svg', 'feedback/index.html', 'feedback/copy.js',
    'privacy/index.html', 'terms/index.html',
    'images/p02.webp', 'images/p03.webp', 'images/p07.webp', 'images/p10-assembly.webp',
}
# Retired sources remain in repository history/validation, never in a deployment.
RETIRED_SOURCE_PATHS = set(json.loads((ROOT/'scripts'/'retired_source_paths.json').read_text()))
def public_path(upload, relative):
    return upload == 'Upload_1' and relative.as_posix() in PUBLIC_ROOT_FILES

def copy_public_source(source, output):
    if source.is_symlink() or not source.is_dir():
        raise ValueError('Unexpected public source directory; owner review required')
    for path in sorted(source.rglob('*')):
        if path.is_symlink():
            raise ValueError('Symlink in public sources; publication blocked')
        if path.is_dir():
            continue
        relative = path.relative_to(source)
        if not path.is_file():
            raise ValueError('Unexpected file in public sources; publication blocked')
        if not public_path(source.name, relative):
            if source.name+'/'+relative.as_posix() in RETIRED_SOURCE_PATHS:
                continue
            raise ValueError('Unexpected file in public sources; publication blocked')
        target = output / relative
        if target.exists():
            raise ValueError('Duplicate public path; publication blocked')
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)


# Only learning pages permit the existing Google tag; it is loaded after opt-in.
GOOGLE_TAG = 'https://www.googletagmanager.com'
GOOGLE_COLLECTION = 'https://*.google-analytics.com https://*.analytics.google.com'
def add_page_measurement(content):
    def policy(match):
        directives = {part.strip().split()[0]: part.strip().split()[1:]
                      for part in match.group(2).split(';') if part.strip()}
        for name, sources in (
            ('script-src', ["'self'", GOOGLE_TAG]),
            ('connect-src', [GOOGLE_TAG, *GOOGLE_COLLECTION.split()]),
            ('img-src', [GOOGLE_TAG, *GOOGLE_COLLECTION.split()]),
        ):
            directives[name] = list(dict.fromkeys(directives.get(name, []) + sources))
        return match.group(1) + '; '.join(' '.join([name, *values]) for name, values in directives.items()) + match.group(3)
    content = re.sub(r'(http-equiv="Content-Security-Policy" content=")([^"]+)(")', policy, content, count=1)
    return content.replace('</head>', '<script defer src="/measurement-client.js?v=2"></script></head>', 1)


def build(output):
    output.mkdir(parents=True, exist_ok=False)
    for name in ('Upload_1', 'Upload_2', 'Upload_3'):
        copy_public_source(ROOT/name, output)
    # Original course drawings and exact, hash-verified STEP byte streams.
    course = json.loads(subprocess.check_output(['node', str(ROOT/'scripts/render_project_course.cjs')], text=True))
    directory = output/'projects'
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
    # Only the integrated applications and minimal version-1 compatibility
    # metadata enter the production script. No old UI or question bank ships.
    catalog = json.loads(subprocess.check_output(['node', str(ROOT/'scripts/render_course_data.cjs')], text=True))
    (output/'course-data.js').write_text("'use strict';\nconst COURSE_APPLICATIONS="+json.dumps(course['projects'],ensure_ascii=True,separators=(',',':'))+";\nconst COURSE_COMPAT="+json.dumps(catalog['compat'],separators=(',',':'))+";\n")
    # Generate the static reading edition from the exact same curriculum data.
    # It is not a separate catalog of legacy lessons.
    def page(route, title, description, body):
        path=output/route/'index.html'
        path.parent.mkdir(parents=True,exist_ok=True)
        url=ORIGIN+'/'+route+'/'
        path.write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{html.escape(title)} | Workbench CAD</title><meta name="description" content="{html.escape(description,quote=True)}"><link rel="canonical" href="{url}"><link rel="stylesheet" href="/style.css"><link rel="icon" href="/icon.svg"></head><body><main class="nojs-course"><nav class="reading-nav" aria-label="Reading navigation"><a class="static-brand" href="/"><img src="/icon.svg" width="34" height="34" alt="">Workbench CAD</a><a href="/learn/">Curriculum</a></nav>{body}<p><a href="/#learn">Open interactive course</a></p><footer><nav class="support-footer" aria-label="Site information"><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms of service</a><a href="/feedback/">Contact &amp; feedback</a></nav></footer></main></body></html>''')
    index=['<h1>CAD curriculum</h1><p>Read the same software-independent course without JavaScript, or open the interactive version for diagrams and assessments.</p>']
    for u in catalog['units']:
        index.append('<section class="card"><h2>'+html.escape(u['title'])+'</h2><p>'+html.escape(u['subtitle'])+'</p><ul>')
        for l in u['lessons']:
            route='learn/'+l['id'].lower()
            index.append(f'<li><a href="/{route}/">{html.escape(l["title"])}</a></li>')
            body='<h1>'+html.escape(l['title'])+'</h1><p>'+html.escape(l['goal'])+'</p><section class="card"><h2>Understand the concept</h2><p>'+html.escape(l['concept'])+'</p><h2>How to use it in CAD</h2><p>'+html.escape(l['workflow'])+'</p><ol>' + ''.join('<li>'+html.escape(step)+'</li>' for step in l['steps'])+'</ol><h2>Worked example</h2><p>'+html.escape(l['example'])+'</p><h2>Common mistake</h2><p>'+html.escape(l['trap'])+'</p></section><a class="button primary" href="/#concept:'+l['id']+'">Explore the diagram and answer questions</a>'
            page(route,l['title'],l['goal'],body)
        index.append('</ul></section>')
    page('learn','CAD curriculum','Free independent CAD concepts, design intent and feature modeling.',''.join(index))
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
            if path.relative_to(output).as_posix() == 'index.html' or path.relative_to(output).as_posix().startswith('learn/'):
                content = add_page_measurement(content)
        path.write_text(content)
    # The single local consent client is not part of the sitemap.
    shutil.copyfile(ROOT/'scripts'/'measurement-client.js', output/'measurement-client.js')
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
