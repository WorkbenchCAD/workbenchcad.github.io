"""Local visual smoke test for the unified course. Synthetic state; no external services."""
import functools
import http.server
import os
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

site=Path(sys.argv[1]).resolve()
screens=Path(sys.argv[2]) if len(sys.argv)>2 else None
if screens: screens.mkdir(parents=True,exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or (str(Path('/usr/lib/chromium/chromium')) if Path('/usr/lib/chromium/chromium').exists() else None))
    context=browser.new_context(viewport={'width':1440,'height':960},service_workers='block')
    # Never load external resources or opt into tracking.
    context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
    page=context.new_page()
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(url)
    if page.get_by_role('button',name='Decline analytics').is_visible():
        page.get_by_role('button',name='Decline analytics').click()
    routes=page.evaluate("['home','learn','dashboard','placement','crosswalk','search','sources','privacy',...ACADEMY.flatMap(u=>['unit:'+u.id,'unitcheck:'+u.id,...u.lessons.map(l=>'concept:'+l.id)]),...COURSE_APPLICATIONS.map(p=>'project:'+p.id)]")
    checks=0
    for width in (320,390,768,1440):
        page.set_viewport_size({'width':width,'height':960})
        for target in routes:
            page.evaluate("(target)=>{location.hash=target}",target)
            page.wait_for_function("(target)=>route===target",arg=target)
            assert page.locator('main h1').count()==1,(width,target)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,target,page.evaluate('document.documentElement.scrollWidth'))
            checks+=1
        page.evaluate("location.hash='home'")
        page.wait_for_function("route==='home'")
        page.locator('.featured-grid').scroll_into_view_if_needed()
        page.wait_for_function("Array.from(document.querySelectorAll('main img')).every(x=>x.complete&&x.naturalWidth>0)")
        assert page.locator('.hero-model .starter-diagram').count()==1
        assert page.locator('.featured-project img').count()==4
        assert page.locator('.academy-continue').count()==0
        page.evaluate('window.scrollTo(0,0)')
        if screens: page.screenshot(path=str(screens/f'home-{width}.png'),full_page=True)
    # Verify the selected model links and one interactive lesson.
    page.locator('.featured-project[href="#project:P10"]').click()
    page.wait_for_function("route==='project:P10'")
    assert page.locator('.project-preview img').count()==1
    page.evaluate("location.hash='concept:C01'")
    page.wait_for_function("route==='concept:C01'")
    assert page.locator('.ad-svg').count()==1
    page.evaluate("state.academy.practice.C01=ACADEMY_LESSONS[0].practice.length;state.academy.transfer.C01=true;save();location.hash='home'")
    page.wait_for_function("route==='home'")
    assert '1 of 40 concepts checked' in page.locator('.home-progress').inner_text()
    page.reload()
    assert '1 of 40 concepts checked' in page.locator('.home-progress').inner_text()
    page.evaluate("state.theme='dark';wbApplyTheme()")
    assert page.locator('html').get_attribute('data-theme')=='dark'
    if screens:page.screenshot(path=str(screens/'home-dark.png'),full_page=True)
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#menu').click();assert page.locator('#menu').get_attribute('aria-expanded')=='true'
    page.keyboard.press('Escape');assert page.locator('#menu').get_attribute('aria-expanded')=='false'
    assert page.locator('#menu').evaluate('(e)=>document.activeElement===e')
    for path in ('learn/','learn/c01/','feedback/'):
        page.goto(url+path)
        assert page.locator('main h1').count()==1
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert not errors,errors
    browser.close()
server.shutdown()
print(f'{checks} responsive route checks passed, images, navigation, synthetic progress, dark theme, mobile keyboard dismissal and static pages.')
