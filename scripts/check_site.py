#!/usr/bin/env python3
"""Check published files, navigation, metadata and basic security/accessibility."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote
import xml.etree.ElementTree as ET

ORIGIN = 'https://workbenchcad.github.io'


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.tags = []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


def check(root):
    pages = sorted(root.rglob('index.html'))
    expected = set()
    links = 0
    problems = []
    for path in pages:
        route = path.parent.relative_to(root).as_posix().strip('.')
        url = ORIGIN+'/' + (route+'/' if route else '')
        expected.add(url)
        page = Page(path.read_text())
        tags = page.tags
        def require(condition, message):
            if not condition:
                problems.append(f'{path.relative_to(root)}: {message}')
        require(any(t == 'html' and a.get('lang') == 'en' for t,a in tags), 'missing page language')
        require(sum(t == 'h1' for t,a in tags) == 1, 'expected one H1')
        require(any(t == 'main' for t,a in tags), 'missing main landmark')
        require(any(t == 'title' for t,a in tags), 'missing title')
        require(any(t == 'link' and a.get('rel') == 'canonical' and a.get('href') == url for t,a in tags), 'wrong canonical')
        for name in ('description', 'viewport', 'twitter:card'):
            require(any(t == 'meta' and a.get('name') == name and a.get('content') for t,a in tags), f'missing {name}')
        require(any(t == 'meta' and a.get('property') == 'og:url' and a.get('content') == url for t,a in tags), 'missing sharing URL')
        require(any(t == 'meta' and a.get('http-equiv','').lower() == 'content-security-policy' and "default-src 'none'" in a.get('content','') for t,a in tags), 'missing restrictive CSP')
        for support_path in ('/privacy/', '/terms/', '/feedback/'):
            require(any(t == 'a' and a.get('href') == support_path for t,a in tags), f'missing support link {support_path}')
        policies = [a.get('content','') for t,a in tags if t == 'meta' and
                    a.get('http-equiv','').lower() == 'content-security-policy']
        require(len(policies) == 1, 'missing unique CSP')
        if len(policies) == 1:
            directives = {p.strip().split()[0]: p.strip().split()[1:] for p in policies[0].split(';') if p.strip()}
            require(directives.get('default-src') == ["'none'"], 'unexpected default resource policy')
            require(set(directives.get('script-src', [])) <= {"'self'"}, 'third-party script access')
            require(set(directives.get('connect-src', [])) <= {"'self'"}, 'third-party network access')
            require(set(directives.get('img-src', [])) <= {"'self'", 'data:'}, 'third-party image access')
            require(set(directives.get('frame-src', [])) <= {"'none'"}, 'third-party frame access')
        if route in ('privacy', 'terms', 'feedback'):
            allowed = ['/feedback/copy.js'] if route == 'feedback' else []
            require([a.get('src') for t,a in tags if t == 'script'] == allowed, 'unexpected script on support page')
            require(not any(t == 'form' for t,a in tags), 'support pages must not submit data')
        for tag, attrs in tags:
            require(not any(k.startswith('on') for k in attrs), 'inline event handler')
            if tag == 'img':
                require('alt' in attrs, 'missing image alt')
            if tag == 'script':
                require(bool(attrs.get('src')) and not urlparse(attrs['src']).netloc, 'external/inline script')
            for key in ('href', 'src'):
                link = attrs.get(key)
                if not link or link.startswith(('data:', 'mailto:')):
                    continue
                resolved = urlparse(urljoin(url, link))
                require(resolved.scheme == 'https', f'insecure link {link}')
                if resolved.netloc != urlparse(ORIGIN).netloc:
                    continue
                links += 1
                target = root/unquote(resolved.path).lstrip('/')
                if target.is_dir():
                    target /= 'index.html'
                require(target.is_file(), f'broken internal URL {link}')
    sitemap = ET.parse(root/'sitemap.xml')
    actual = {e.text for e in sitemap.findall('.//{*}loc')}
    if actual != expected:
        problems.append('Sitemap does not match built public pages')
    if ORIGIN+'/sitemap.xml' not in (root/'robots.txt').read_text():
        problems.append('robots.txt sitemap URL is missing')
    if len(pages) != 45:
        problems.append('Expected homepage, feedback, privacy, terms, current lesson index and 40 concepts')
    if (root/'models').exists() or (root/'learn/l01').exists() or (root/'learn/project-course').exists():
        problems.append('Retired pages must not be published')
    if problems:
        raise SystemExit('\n'.join(problems))
    print(f'{len(pages)} HTML pages and {links} internal links checked; sitemap and basic checks passed')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('site', type=Path)
    check(parser.parse_args().site)
