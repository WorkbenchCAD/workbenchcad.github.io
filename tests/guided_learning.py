"""Synthetic beginner journey and responsive layout checks; no external resources."""
import functools
import http.server
import os
from pathlib import Path
import sys
import threading
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

site = Path(sys.argv[1]).resolve()
screens = Path(sys.argv[2]) if len(sys.argv) > 2 else None
if screens: screens.mkdir(parents=True, exist_ok=True)
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(site)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or ('/usr/lib/chromium/chromium' if Path('/usr/lib/chromium/chromium').exists() else None))
    context = browser.new_context(viewport={'width': 1440, 'height': 900}, service_workers='block')
    context.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    def open_route(target):
        page.evaluate('(target)=>location.hash=target',target)
        page.wait_for_function('(target)=>route===target',arg=target)
        assert page.locator('main h1').count()==1
    def fit():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), (page.url,page.viewport_size)
    def answer(kind):
        qs = page.evaluate("(kind)=>kind==='practice'?academyLesson('C01').practice:[academyLesson('C01').transfer]",kind)
        form = page.locator(f'form[data-kind="{kind}"]')
        for i,q in enumerate(qs):
            if q['kind']=='multi':
                for j in q['answer']: form.locator(f'[name=q{i}_{j}]').check()
                form.locator(f'[name=q{i}_confirmed]').check()
            elif q['kind']=='number': form.locator(f'[name=q{i}]').fill(str(q['answer']))
            else: form.locator(f'[name=q{i}][value="{q["answer"]}"]').check()
        form.locator('button[type=submit]').click()
        assert 'saved locally' in form.locator('.academy-result').inner_text()
        return form
    assert page.locator('.hero-copy .primary').inner_text()=='Start here'
    page.locator('.hero-copy .primary').click()
    page.wait_for_function("route==='concept:C01'")
    assert page.locator('button[data-section]').count()==1
    page.get_by_role('button',name='Jump to practice').click()
    assert page.evaluate("document.activeElement.id==='lesson-practice'")
    practice=answer('practice')
    assert practice.get_by_text('Practice complete.',exact=False).is_visible()
    assert practice.locator('button[data-section]').count()==0
    page.locator('#lesson-transfer').scroll_into_view_if_needed()
    transfer=answer('transfer')
    assert page.locator('.academy-titleline .academy-status').inner_text()=='Checked'
    assert transfer.locator('a[href="#concept:C02"]').count()==0
    page.locator('[name=original]').fill('12000')
    page.locator('[name=updated]').fill('15000')
    page.get_by_role('button',name='Check volumes').click()
    assert 'First volume check complete!' in page.locator('.starter-form .academy-result').inner_text()
    page.locator('.academy-lessonfooter').get_by_role('link',name='Next concept').click()
    page.wait_for_function("route==='concept:C02'")
    open_route('learn')
    assert page.locator('.compact-lesson.is-next').count()==1
    assert page.locator('.compact-lesson.is-next').get_attribute('href')=='#concept:C02'
    assert page.locator('.compact-lesson').count()==40
    assert all('Not started' not in text for text in page.locator('.curriculum-lessons').all_inner_texts())
    assert page.locator('.compact-lesson small').count()==0
    page.reload()
    assert page.locator('.compact-lesson.is-next').get_attribute('href')=='#concept:C02'
    open_route('project:P01')
    page.locator('.project-prerequisites summary').click()
    page.locator('a[href="#concept:C06"]').click()
    page.wait_for_function("route==='concept:C06'")
    assert page.locator('a[href="#project:P01"]').count()>0
    open_route('home')
    assert page.locator('.hero-copy .primary').get_attribute('href')=='#concept:C02'
    assert page.get_by_role('link',name='Resume last lesson').get_attribute('href')=='#concept:C06'
    assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()")=='#ffffff'
    # Placement uses a single visible question, preserves answers while navigating,
    # enables an honest skip, and never changes local course progress.
    open_route('placement')
    original_progress = page.evaluate("localStorage.getItem('workbench-cad-v1')")
    form = page.locator('form[data-form="placement"]')
    questions = page.evaluate('PLACEMENT.map(([,q])=>q)')
    assert form.locator('[data-placement-step]:visible').count()==1
    assert form.locator('[data-placement-position]').inner_text()=='Question 1 of 12'
    assert form.get_by_role('button',name='Back').is_disabled()
    for i,q in enumerate(questions):
        assert form.locator('[data-placement-step]:visible').count()==1
        assert form.locator('[data-placement-position]').inner_text()==f'Question {i+1} of 12'
        if i!=1: # Deliberately leave the first numerical answer blank.
            item=form.locator(f'[name=q{i}]')
            if q['kind']=='number': item.fill(str(q['answer']))
            else: form.locator(f'[name=q{i}][value="{q["answer"]}"]').check()
        if i==1:
            form.get_by_role('button',name='Back').click()
            assert form.locator(f'[name=q0][value="{questions[0]["answer"]}"]').is_checked()
            form.get_by_role('button',name='Next question').click()
        form.locator('[data-placement-next]').click()
    assert '11 / 12 correct' in form.locator('.academy-result').inner_text()
    assert 'Unanswered' in form.locator('.academy-result').inner_text()
    assert page.evaluate("localStorage.getItem('workbench-cad-v1')")==original_progress
    form.get_by_role('button',name='Retake placement check').click()
    assert form.locator('[data-placement-position]').inner_text()=='Question 1 of 12'
    assert form.locator('[data-placement-answered]').inner_text()=='0 answered'
    assert form.locator('input:checked').count()==0
    for width in (320,390,768,1440):
        page.set_viewport_size({'width':width,'height':900})
        for target in ('home','learn','unit:U1','concept:C01','project:P01','dashboard','search','bookmarks','placement'):
            open_route(target); fit()
            if screens and target in ('home','learn','concept:C01'):
                page.screenshot(path=str(screens/f'{target.replace(":","-")}-{width}.png'))
    page.evaluate("state.theme='dark';wbApplyTheme()")
    assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()")=='#111827'
    open_route('learn');fit()
    if screens: page.screenshot(path=str(screens/'learn-dark.png'))
    assert not errors,errors
    browser.close()
server.shutdown()
print('Guided learning: first lesson, practice, transfer, next lesson, exact project links, resume, reload and placement navigation, 37 responsive/dark layout checks passed.')
