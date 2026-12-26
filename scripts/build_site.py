#!/usr/bin/env python3
"""Assemble the existing three upload directories into the branded Pages site."""
import argparse
import re
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://workbenchcad.github.io'
OLD = 'https://reyyan7062.github.io/workbench-cad/'
NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
PUBLIC_ROOT_FILES = {
    'README.md', 'index.html', 'app.js', 'data.js', 'lessons.js', 'v2.js',
    'style.css', 'sw.js', 'advanced.js', 'advanced-data.js', 'manifest.webmanifest', 'sitemap.xml', 'robots.txt',
    'icon.svg', 'hero-part.svg',
}


def public_path(upload, relative):
    path = relative.as_posix()
    if upload == 'Upload_1':
        # Exact allowlist for original, generated CAD lab assets. No general STEP
        # or SVG upload allowance; private learner files remain rejected.
        lab_files = {f'learn/advanced-modeling-lab/{name}{suffix}' for name in
                     ('flanged-bushing', 'offset-transition', 'swept-elbow', 'sensor-enclosure')
                     for suffix in ('.svg', '-preview.svg', '-section.svg', '-a.step', '-b.step')}
        if path in lab_files or path == 'learn/advanced-modeling-lab/sensor-enclosure-c.step':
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
