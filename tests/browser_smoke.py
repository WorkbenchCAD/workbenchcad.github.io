"""Optional local browser checks. Run against a built site with existing Playwright and Chromium.
No package install, external site, real user data, or deployed service is used.
Usage: python3 tests/browser_smoke.py _site
"""
import argparse
import functools
import http.server
import os
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('site', type=Path)
    parser.add_argument('--screenshots', type=Path)
    args = parser.parse_args()
    handler = functools.partial(QuietHandler, directory=str(args.site.resolve()))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    routes = ['home','onboarding','dashboard','curriculum','lesson:L01','lesson:L34',
              'exercises','exercise:B01','exercise:I09','exercise:A10','exams',
              'history','diagnostic:1','search','tools','planner','log','about','privacy']
    count = 0
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or (str(Path('/usr/lib/chromium/chromium')) if Path('/usr/lib/chromium/chromium').exists() else None), args=[])
        context = browser.new_context(viewport={'width':1440,'height':960}, service_workers='block')
        page = context.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: errors.append('Unexpected request origin: '+r.url) if not r.url.startswith(url) else None)
        page.goto(url)
        def route(r):
            page.evaluate('(r) => { location.hash=r }',r)
            page.wait_for_function('(r) => route === r',arg=r)
            page.locator('#main h1').wait_for()
        def fit(label):
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), (label, page.evaluate('document.documentElement.scrollWidth'), page.viewport_size)
        for w in (320,390,768,1440):
            page.set_viewport_size({'width':w,'height':900})
            for r in routes:
                route(r)
                fit(r)
                assert page.locator('#main h1').count() == 1, r
                count += 1
            for static in ('learn/','learn/l01/','models/','models/b01/','feedback/'):
                page.goto(url+static)
                fit(static)
                assert page.locator('main h1').count() == 1
                count += 1
            page.goto(url)
        page.set_viewport_size({'width':390,'height':844})
        route('exercise:B01')
        page.locator('#menu').click()
        assert page.locator('#menu').get_attribute('aria-expanded')=='true'
        page.keyboard.press('Escape')
        assert page.locator('#menu').get_attribute('aria-expanded')=='false'
        assert page.locator('#menu').evaluate('(e)=>document.activeElement===e')
        # Synthetic legacy record survives new answer submission and reload.
        page.evaluate("""() => {state.records.B01={status:'needs-work',actual:'0',minutes:17,note:'Synthetic retained note'};save();render()}""")
        assert page.locator('[data-form=model] input').count()==1
        page.get_by_role('button',name='Enter answer',exact=True).click()
        field = page.locator('[name=actual]')
        assert field.evaluate('(e)=>document.activeElement===e')
        field.fill('0')
        page.get_by_role('button',name='Check answer').click()
        assert 'Try again' in page.locator('#model-feedback').inner_text()
        field.fill(str(page.evaluate("target(library.find(e=>e.id==='B01'))")))
        page.get_by_role('button',name='Check answer').click()
        assert 'Correct' in page.locator('#model-feedback').inner_text()
        page.reload()
        assert 'Correct' in page.locator('#model-feedback').inner_text()
        assert page.evaluate("state.records.B01.minutes===17 && state.records.B01.note==='Synthetic retained note' && verified(library.find(e=>e.id==='B01'))")
        # Center-of-mass type and zero manual minutes.
        com = page.evaluate("library.find(e=>e.question==='comX').id")
        route('exercise:'+com)
        assert 'Center of mass' in page.locator('.answer-label').inner_text()
        page.locator('[name=actual]').fill(str(page.evaluate("(id)=>target(library.find(e=>e.id===id))",com)))
        page.get_by_role('button',name='Check answer').click()
        assert 'Correct' in page.locator('#model-feedback').inner_text()
        assert page.evaluate("(id)=>state.records[id].minutes==='' && verified(library.find(e=>e.id===id))",com)
        route('lesson:L01')
        correct = page.evaluate('GUIDE.L01[5]')
        page.locator(f'[data-action="quiz:L01:{correct}"]').click()
        assert page.locator('[data-lesson=L01]').is_checked()
        assert page.locator(f'[data-action="quiz:L01:{correct}"]').evaluate('(e)=>document.activeElement===e')
        route('dashboard')
        assert 'Study hours' not in page.locator('main').inner_text()
        route('planner')
        assert page.locator('[name=minutes]').count()==0
        route('log')
        assert page.locator('[name=minutes]').count()==0
        route('tools')
        page.get_by_role('button',name='Custom models',exact=True).click()
        assert page.locator('[name=minutes]').count()==0
        # Exam numeric and concept answers persist, and timer remains active.
        route('exams')
        page.locator('[data-action="start:WA1"]').click()
        page.wait_for_function("route === 'exam:WA1'")
        assert page.locator('#clock').inner_text() != '--:--'
        assert page.locator('[data-answer="0"]').count()==1
        page.locator('[data-answer="0"]').fill('12.3456')
        assert '✓' in page.locator('[data-action="question:0"]').inner_text()
        page.locator('[data-action="question:6"]').click()
        page.locator('[data-answer="6"]').first.check()
        page.reload()
        assert page.locator('[data-answer="6"]').first.is_checked()
        page.locator('[data-action="question:0"]').click()
        assert page.locator('[data-answer="0"]').input_value()=='12.3456'
        assert page.locator('#clock').inner_text() != '--:--'
        fit('active exam')
        page.once('dialog',lambda d:d.accept())
        page.get_by_role('button',name='Submit exam',exact=True).click()
        page.wait_for_function("route === 'history' && state.active === null")
        assert page.evaluate('state.attempts.length===1')
        # Synthetic backup export/import compatibility is covered in the regression suite.
        if args.screenshots:
            args.screenshots.mkdir(parents=True,exist_ok=True)
            for w,h,r,name in [(1440,960,'home','home-desktop'),(1440,960,'exercise:B01','model-desktop'),(390,844,'exercise:B01','model-mobile'),(390,844,'dashboard','progress-mobile')]:
                page.set_viewport_size({'width':w,'height':h})
                route(r)
                page.screenshot(path=str(args.screenshots/(name+'.png')),full_page=True)
            page.set_viewport_size({'width':1440,'height':960})
            route('home')
            page.locator('#theme').click()
            fit('dark home')
            page.screenshot(path=str(args.screenshots/'home-dark.png'),full_page=True)
        assert not errors, errors
        browser.close()
    server.shutdown()
    print(f'PASS: {count} app/static route-viewport checks; menu, focus, mass & COM answers, legacy retention, lesson completion, exam persistence/submission; no page errors or external requests.')
if __name__ == '__main__':
    main()
