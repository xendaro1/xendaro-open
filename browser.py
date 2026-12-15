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
    # Exercise all six paths, including the seven grown-up-led games.
    p.reload()
    p.wait_for_selector('#welcome',state='attached')
    def visit(key):
        p.evaluate("""key=>{
          if(location.hash==='#'+key)return Promise.resolve();
          return new Promise(resolve=>{
            window.addEventListener('hashchange',()=>resolve(),{once:true});
            location.hash=key;
          })
        }""",key)
        assert not issues,issues
    keys=['together','teens','college','career','family','retirement']
    def link(k,i):
        return (k+'/' if k!='college' else '')+slugs[i]
    for width,large in [(390,False),(1280,False),(768,False),(320,False),(320,True),(390,True)]:
        p.set_viewport_size({'width':width,'height':860})
        if large!=(p.get_attribute('#bigger','aria-pressed')=='true'):p.click('#bigger')
        visit('start')
        assert p.locator('#paths a').count()==6
        assert p.is_visible('#welcome')
        if width in (390,1280):shot('start'+str(width)+str(large)+'.png')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for k in keys:
            visit(k)
            assert p.is_visible('#track') and p.locator('#track a.tile:visible').count()==6
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(k,width,large)
            if width==390 and not large:shot(k+'.png')
            for i in range(7):
                visit(link(k,i))
                assert p.is_visible('#work h1:visible'),(k,i)
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(k,i,width,large)
                if k=='together':
                    assert p.is_visible('#play') and p.is_hidden('#chat') and not p.locator('main input:visible, main textarea:visible, main a[href^=http]:visible').count()
                else:
                    assert p.is_visible('#page-'+slugs[i]) and p.is_visible('#chat')
                    if i not in [1,3]:assert p.input_value('#prompt') and p.text_content('#verify') and p.text_content('#follow')
                if width==390 and not large and ((k=='together' and i==2) or (k=='retirement' and i==4) or (k=='teens' and i==0)):shot(k+'-exercise.png')
    print('Checked 42 activities, six path pages, home and larger text')
    p.click('#bigger')
    for k in keys:
        visit(k)
        assert copy('#sharePath').endswith('/#'+k)
        if k=='college':continue
        if k=='together':
            p.click('#how');p.wait_for_selector('#playInfo');p.click('#playInfo .close')
            for i in range(7):
                visit(link(k,i))
                p.locator('#play .choice').first.click()
                assert p.locator('#play .right').count()==1
                p.click('#play .btn')
                assert p.locator('#play a').get_attribute('href')=='#'+link(k,(i+1)%7)
                assert copy('#share').endswith('#'+link(k,i))
            continue
        visit(link(k,0))
        prior=p.inner_text('#amount')
        p.click('#swap');assert prior!=p.inner_text('#amount')
        p.fill('#units','-1');assert p.is_hidden('#ready')
        p.fill('#units','4');assert p.is_visible('#ready')
        visit(link(k,1))
        p.click('#hide')
        while p.locator('#suggest button').count():p.locator('#suggest button').first.click()
        p.check('#review');assert '@' not in copy('[data-copy=prompt]')
        p.fill('#raw',k+' draft only')
        assert not p.is_checked('#review') and not p.input_value('#prompt')
        visit(link(k,2));p.select_option('#call','3' if k=='family' else '2')
        assert 'Exactly' in p.inner_text('#feedback')
        visit(link(k,3));p.check('#ok0')
        assert p.input_value('#line0') in copy('[data-copy=prompt]')
        assert p.input_value('#line1') not in p.input_value('#prompt')
        visit(link(k,4))
        if k=='retirement':
            p.click('#newMemory');assert p.is_hidden('#ready')
            p.fill('#memory0','A red bicycle');p.fill('#memory1','The Red Rocket')
            assert copy('#memoryCopy')=='A red bicycle The Red Rocket'
            assert 'Red Rocket' in copy('[data-copy=prompt]')
            with p.expect_download() as story_file:p.click('#memorySave')
            assert story_file.value.path().read_text()=='A red bicycle The Red Rocket'
            p.click('#page-keep-the-edit summary')
            p.wait_for_selector('#memory0',state='hidden')
            assert 'Red Rocket' not in copy('[data-copy=prompt]')
        assert p.input_value('#before') not in copy('#copyRule')
        assert p.input_value('#before') in copy('[data-copy=prompt]')
        visit(link(k,5))
        for j in range(3):
            p.locator('#responses button').first.click()
            assert p.locator('#responses .right').count()==1
            p.click('#nextQ')
        assert 'of 3' in p.inner_text('#recruit')
        visit(link(k,6))
        for j in range(3):
            for _ in range(2):
                p.locator('#answers button').first.click()
                p.click('#change')
        assert p.input_value('#case')=='0'
    for k in ['teens','family','career','retirement']:
        visit(link(k,1))
        assert p.input_value('#raw')==k+' draft only'
        assert copy('#share')=='https://xendaro-open.dmcvay.chatgpt.site/#'+link(k,1)
    p.click('#wipe');p.click('#confirm')
    for k in ['teens','family','career','retirement']:
        visit(link(k,1));assert 'draft only' not in p.input_value('#raw')
    visit('start');p.locator('#paths a[href="#family"]').click()
    p.click('#first');p.wait_for_selector('#ok0')
    p.click('#toPath');p.click('#track a[href="#start"]');p.wait_for_selector('#welcome')
    assert not issues,issues
    print('Games, coaching, copy isolation, navigation, comparisons and cross-path reset passed.')
    b.close()
