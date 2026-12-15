"""Test the offline GitHub edition. Install Python Playwright and its Chromium first."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
app=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'index.html'
slugs=['borrow-my-method','before-you-paste','show-me-where','pick-up-here','keep-the-edit','rehearsal-mode','one-change']
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,args=['--disable-gpu'])
    p=b.new_page()
    p.set_default_timeout(2400)
    issues=[]
    p.on('pageerror',lambda e:issues.append(str(e)))
    p.on('request',lambda r:issues.append(r.url) if r.url.startswith('http') else None)
    p.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copied=s}}})""")
    p.goto(app.as_uri())
    assert not issues,issues
    def route(key):
        p.evaluate('s=>location.hash=s',key)
        p.locator('#page-'+key if key in slugs else '#home').wait_for(state='visible')
    def shot(filename):
        if 'SNAPDIR' in os.environ:p.screenshot(path=str(Path(os.environ['SNAPDIR'])/filename),full_page=True)
    def copy(css):
        p.evaluate("window.copied=''")
        p.click(css)
        return p.evaluate("window.copied")
    for width in [1280,390,320,768]:
        p.set_viewport_size({'width':width,'height':850})
        for slug in ['home']+slugs:
            route(slug)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,slug)
            if width==390 or (width==1280 and slug in ['home','borrow-my-method']):shot(slug+str(width)+'.png')
            if slug!='home':
                assert p.locator('#ready a').count()==2
                assert p.locator('#share').is_visible()
    print('Layout checked at 320, 390, 768 and 1280 across all tools')
    p.set_viewport_size({'width':390,'height':840})
    route('home')
    p.click('#how');assert p.is_visible('#info');p.click('#info .close')
    p.click('a[href="#borrow-my-method"]')
    assert 'A by $1,160' in p.inner_text('#totals')
    p.uncheck('#include')
    assert '3,000' not in copy('[data-copy=prompt]')
    assert 'B by $1,840' in p.inner_text('#totals')
    p.fill('#p00','')
    assert p.is_hidden('#ready') and not p.input_value('#prompt')
    p.fill('#p00','124321')
    assert '124,321' in copy('[data-copy=prompt]')
    assert '124' not in copy('#share')
    p.click('#page-borrow-my-method summary')
    assert '124' not in copy('#copyMethod')
    route(slugs[1]);p.click('#hide')
    while p.locator('#suggest button').count():p.locator('#suggest button').first.click()
    assert p.is_hidden('#ready')
    p.check('#review')
    assert not any(w in copy('[data-copy=prompt]') for w in ['Jordan','555','@'])
    p.click('#undo');assert p.is_hidden('#ready')
    p.fill('#raw','<img src=x onerror="alert(1)">')
    assert not p.locator('#clean img').count()
    route(slugs[2])
    assert p.locator('mark').count()==1
    p.select_option('#call','2')
    assert 'Exactly' in p.inner_text('#feedback')
    p.fill('#source','<img src=x> Just a sample.')
    assert p.locator('mark').count()==0 and not p.locator('#context img').count()
    route(slugs[3])
    assert p.is_hidden('#ready')
    p.check('#ok0')
    assert 'operations' in copy('[data-copy=prompt]') and 'eight' not in p.input_value('#prompt')
    p.fill('#line0','Edited note');assert not p.is_checked('#ok0') and p.is_hidden('#ready')
    p.check('#ok0')
    with p.expect_download() as evt:p.click('#saveNote')
    assert 'Edited note' in evt.value.path().read_text()
    route(slugs[4])
    assert '50%' not in copy('#copyRule')
    assert '50%' in copy('[data-copy=prompt]')
    p.fill('#except','')
    assert p.is_hidden('#ready') and p.is_disabled('#copyRule')
    route(slugs[5])
    for idx in [1,0,2]:
        p.locator('#responses button').nth(idx).click()
        assert p.locator('#responses .right').count()==1
        p.click('#nextQ')
    assert '3 of 3' in p.inner_text('#recruit')
    route(slugs[6])
    for a,best in [(1,0),(1,0),(1,1),(0,1),(1,0),(1,2),(0,1)]:
        for i in [a,best]:
            p.locator('#answers button').nth(i).click()
            assert 'Correct' in p.inner_text('#check')
            p.click('#change')
    assert p.input_value('#case')=='0'
    p.locator('#chat summary').first.click();assert copy('[data-copy=follow]')
    p.click('#wipe');p.click('#confirm')
    assert p.input_value('#p00')=='61000' and not p.is_checked('#ok0')
    assert 'Edited note' not in p.input_value('#line0')
    p.evaluate('() => { navigator.clipboard.writeText=async()=>{throw Error("unavailable")} }')
    p.click('[data-copy=prompt]')
    assert p.input_value('#copyText')==p.input_value('#prompt')
    p.click('#manual .close')
    assert not issues,issues
    print('All seven flows, selective copies, downloads, reset and copy fallback passed. No network requests.')
    b.close()
