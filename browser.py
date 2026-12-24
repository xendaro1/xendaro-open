"""Test the offline GitHub edition. Install Python Playwright and its Chromium first."""
import os, re, sys, time
sys.dont_write_bytecode=True
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread, Timer
from playwright.sync_api import sync_playwright
from live_check import look
root=Path(__file__).resolve().parent
app=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'index.html'
slugs=['borrow-my-method','before-you-paste','show-me-where','pick-up-here','keep-the-edit','rehearsal-mode','one-change']
start="""Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copied=s}}});
document.addEventListener('securitypolicyviolation',e=>setTimeout(()=>{throw Error('blocked by the policy of the page: '+e.violatedDirective+' '+e.blockedURI)}))"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,args=['--disable-gpu'])
    p=b.new_page()
    p.set_default_timeout(5000)
    issues=[]
    p.on('pageerror',lambda e:issues.append(str(e)))
    p.on('request',lambda r:issues.append(r.url) if r.url.startswith('http') else None)
    p.add_init_script(start)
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
    p.click('#how');assert p.is_visible('#info') and p.get_by_role('dialog',name='How it works',exact=True).is_visible();p.click('#info .close')
    p.click('#home a[href="#borrow-my-method"]')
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
    # An address behind punctuation is offered, and hiding it leaves the longer address alone.
    p.fill('#raw','Email:-jo@example.org or ...bo.jo@example.org')
    assert p.locator('#suggest button').all_inner_texts()==['Hide jo@example.org','Hide bo.jo@example.org']
    p.locator('#suggest button').first.click()
    assert re.fullmatch(r'Email:-\[detail \d+\] or \.\.\.bo\.jo@example\.org',p.input_value('#raw')),p.input_value('#raw')
    # The same address typed by hand counts only where it stands alone, and a placeholder stays whole.
    p.fill('#raw','jo@example.org and bo.jo@example.org gave a detail');p.fill('#find','jo@example.org')
    assert p.inner_text('#hide')=='Replace 1 match'
    p.click('#hide')
    assert re.fullmatch(r'\[detail \d+\] and bo\.jo@example\.org gave a detail',p.input_value('#raw')),p.input_value('#raw')
    # What a press cannot hide is said beside the button, before the press and after it.
    alone='These words are only part of a longer address or number, so choose all of it to hide it.'
    assert p.is_disabled('#hide') and p.input_value('#find')=='jo@example.org' and p.inner_text('#stays')==alone,p.inner_text('#stays')
    p.fill('#find','bo.jo@example.org');assert p.inner_text('#hide')=='Replace 1 match' and p.inner_text('#stays')==''
    p.fill('#raw','Fax 0305-555-0117 now');assert p.inner_text('#stays')==''
    p.fill('#find','305-555-0117');assert p.is_disabled('#hide') and p.inner_text('#stays')==alone
    p.fill('#find','0305-555-0117');assert p.is_enabled('#hide') and p.inner_text('#stays')==''
    p.fill('#raw','Team: bo.jo@example.org and jo@example.org are on it');p.fill('#find','jo@example.org ')
    assert p.inner_text('#hide')=='Replace 1 match' and p.inner_text('#stays')==alone.replace('only','also')
    p.click('#hide');assert re.fullmatch(r'Team: bo\.jo@example\.org and \[detail \d+\]are on it',p.input_value('#raw')),p.input_value('#raw')
    assert p.inner_text('#stays')==alone
    shot('stays.png')
    p.click('#undo');assert p.inner_text('#stays')=='' and p.input_value('#find')==''
    p.fill('#raw','[detail 1] and bo.jo@example.org gave a detail')
    p.fill('#find','detail 1');assert p.is_disabled('#hide') and 'part of a placeholder' in p.inner_text('#stays')
    p.fill('#find','detail');assert p.inner_text('#hide')=='Replace 1 match'
    p.click('#hide')
    assert re.fullmatch(r'\[detail \d+\] and bo\.jo@example\.org gave a \[detail \d+\]',p.input_value('#raw')),p.input_value('#raw')
    # A long contact list shows twelve suggestions, says how many more there are and opens on request.
    people=lambda a,b:['Hide u%d@example.org'%i for i in range(a,b)]
    p.fill('#raw',' '.join(w[5:] for w in people(0,30)))
    assert p.locator('#suggest button').all_inner_texts()==people(0,12)+['Show all 30']
    assert '18 more contacts found' in p.inner_text('#suggest')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    shot('suggest-more.png')
    p.locator('#suggest button').first.click()
    assert p.locator('#suggest button').all_inner_texts()==people(1,13)+['Show all 29']
    p.get_by_role('button',name='Show all 29',exact=True).click()
    assert p.locator('#suggest button').all_inner_texts()==people(1,30) and 'more contact' not in p.inner_text('#suggest')
    assert p.evaluate('document.activeElement.textContent')=='Hide u13@example.org'
    p.locator('#suggest button').first.click()
    assert p.locator('#suggest button').all_inner_texts()==people(2,30)
    p.fill('#raw',' '.join(w[5:] for w in people(0,13)))
    assert p.locator('#suggest button').all_inner_texts()==people(0,12)+['Show all 13']
    assert '1 more contact found' in p.inner_text('#suggest')
    p.locator('#suggest button').first.click()
    assert p.locator('#suggest button').all_inner_texts()==people(1,13) and 'more contact' not in p.inner_text('#suggest')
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
    p.click('#wipe');assert p.get_by_role('dialog',name='Clear entries on all paths?',exact=True).is_visible();p.click('#confirm')
    assert p.input_value('#p00')=='61000' and not p.is_checked('#ok0')
    assert 'Edited note' not in p.input_value('#line0')
    p.evaluate('() => { navigator.clipboard.writeText=async()=>{throw Error("unavailable")} }')
    p.click('[data-copy=prompt]')
    assert p.input_value('#copyText')==p.input_value('#prompt') and p.get_by_role('dialog',name='Copy this text',exact=True).is_visible()
    p.click('#manual .close')
    assert not issues,issues
    print('All seven flows, selective copies, downloads, reset and copy fallback passed. No network requests.')
    # Exercise all six paths, including the seven adult facilitation guides.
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
        assert p.get_by_role('button',name='Larger text',pressed=large,exact=True).count()==1 and p.inner_text('#bigger')=='Larger text',(width,large)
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
                elif k=='teens':
                    assert p.is_visible('#page-'+slugs[i]) and p.is_hidden('#chat')
                    assert not p.locator('input:not([readonly]):visible, textarea:visible, a[href^=http]:visible, form:visible').count()
                    assert not p.input_value('#prompt')
                    if i==3:assert all(x in p.inner_text('#page-pick-up-here .intro') for x in ['4 cm','9 cm','7 cm']),p.inner_text('#page-pick-up-here .intro')
                    assert not re.search(r'\bchat',p.inner_text('body'),re.I),(i,width,large)
                else:
                    assert p.is_visible('#page-'+slugs[i]) and p.is_visible('#chat')
                    if i not in [1,3]:assert p.input_value('#prompt') and p.text_content('#verify') and p.text_content('#follow')
                    if i==3 and k!='college':assert p.inner_text('#page-pick-up-here .intro').endswith('into your next chat.'),k
                if width==390 and not large and ((k=='together' and i==2) or (k=='retirement' and i==4) or (k=='teens' and i==0)):shot(k+'-exercise.png')
    print('Checked 42 activities, six path pages, home and larger text')
    p.click('#bigger');assert p.get_by_role('button',name='Larger text',pressed=False,exact=True).count()==1
    for k in keys:
        visit(k)
        if k=='teens':
            visit(link(k,0))
            p.click('#plus');assert p.input_value('#units')=='9'
            p.click('#swap');assert p.input_value('#units')=='16'
            for i in range(1,5):
                visit(link(k,i))
                for _ in [0,1]:
                    p.locator('#lab'+str(i)+' .choice').first.click()
                    assert p.locator('#lab'+str(i)+' .right').count()==1
                    p.click('#lab'+str(i)+' .btn')
            visit(link(k,6))
            for _ in range(6):
                p.locator('#answers button').first.click()
                p.click('#change')
            assert p.input_value('#case')=='0'
            continue
        assert copy('#sharePath').endswith('/#'+k)
        if k=='college':continue
        if k=='together':
            p.click('#how');p.wait_for_selector('#playInfo');assert p.get_by_role('dialog',name='For facilitators',exact=True).is_visible();p.click('#playInfo .close')
            for i in range(7):
                visit(link(k,i))
                p.locator('#play .choice').first.click()
                assert p.locator('#play .right').count()==1
                p.click('#play .btn')
                assert p.locator('#play a').get_attribute('href')=='#'+link(k,(i+1)%7)
                assert copy('#share').endswith('#'+link(k,i))
            inview='()=>{const r=document.activeElement.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}'
            for size in [(1366,768),(390,844)]:
                p.set_viewport_size({'width':size[0],'height':size[1]})
                for i in range(7):
                    visit(link(k,i))
                    p.locator('#play .choice').first.focus();p.keyboard.press('Enter')
                    assert p.evaluate('document.activeElement.textContent')=='See the answer' and p.evaluate(inview),(size,i)
                    p.keyboard.press('Enter')
                    assert p.evaluate("document.activeElement.getAttribute('href')")=='#'+link(k,(i+1)%7) and p.evaluate(inview),(size,i)
            p.set_viewport_size({'width':390,'height':860})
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
            p.fill('#memory0','A red bicycle');p.click('#extraLines summary');p.fill('#memory1','The Red Rocket')
            assert copy('#memoryCopy')=='A red bicycle The Red Rocket'
            assert 'Red Rocket' in copy('[data-copy=prompt]')
            with p.expect_download() as story_file:p.click('#memorySave')
            assert story_file.value.path().read_text()=='A red bicycle The Red Rocket'
            p.click('#page-keep-the-edit > details > summary')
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
    for k in ['family','career','retirement']:
        visit(link(k,1))
        assert p.input_value('#raw')==k+' draft only'
        assert copy('#share')=='https://xendaro-open.dmcvay.chatgpt.site/#'+link(k,1)
    p.click('#wipe');p.click('#confirm')
    for k in ['family','career','retirement']:
        visit(link(k,1));assert 'draft only' not in p.input_value('#raw')
    visit('start');p.locator('#paths a[href="#family"]').click()
    p.click('#first');p.wait_for_selector('#ok0')
    p.click('#toPath');p.click('#track a[href="#start"]');p.wait_for_selector('#welcome')
    assert not issues,issues
    print('Guides, coaching, copy isolation, navigation, comparisons and cross-path reset passed.')
    # Keyboard: answering keeps focus on the chosen button, a second press does nothing and Tab reaches the next step.
    for key,box,step in [('teens/show-me-where','#lab2','Try the next step'),('rehearsal-mode','#responses','Next question'),('one-change','#answers','Change one fact')]:
        visit(key)
        assert not p.locator(box+' .right').count(),key
        p.locator(box+' .choice').first.focus();p.keyboard.press('Enter')
        assert p.locator(box+' .right').count()==1,key
        # Chromium drops focus from a disabled button on the next frame, so wait for two before looking.
        p.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        assert p.evaluate("box=>document.activeElement===document.querySelector(box+' .choice')",box),(key,p.evaluate('document.activeElement.tagName'))
        assert p.evaluate("box=>[...document.querySelectorAll(box+' .choice')].every(b=>b.getAttribute('aria-disabled')==='true'&&!b.disabled)",box),key
        notes=p.locator('#page-'+key.split('/')[-1]+' .note:visible').count()
        p.keyboard.press('Enter');p.keyboard.press('Space')
        assert notes==p.locator('#page-'+key.split('/')[-1]+' .note:visible').count() and p.locator(box+' .right').count()==1,key
        for _ in range(p.locator(box+' .choice').count()):p.keyboard.press('Tab')
        assert p.evaluate('document.activeElement.textContent')==step,(key,p.evaluate('document.activeElement.textContent'))
    p.click('#wipe');p.click('#confirm')
    # Screen readers: the totals table is not a live region. One short status line follows a pause in typing.
    visit('borrow-my-method')
    assert p.get_attribute('#totals','aria-live') is None and p.get_attribute('#totals','role') is None
    assert not p.locator('[aria-live] table, [role=status] table').count()
    assert p.text_content('#totalsSaid')=='Year one · A by $1,160. Year two · B by $1,840.'
    p.evaluate("""()=>{window.said=[];const e=document.getElementById('totalsSaid');
      new MutationObserver(()=>window.said.push(e.textContent)).observe(e,{childList:true,characterData:true,subtree:true})}""")
    p.locator('#p00').press('Control+a');p.locator('#p00').press_sequentially('70000')
    assert 'A by $10,160' in p.inner_text('#totals')
    p.wait_for_function('()=>window.said.length>0');p.wait_for_timeout(900)
    assert p.evaluate('window.said')==['Year one · A by $10,160. Year two · A by $7,160.'],p.evaluate('window.said')
    p.uncheck('#include')
    assert p.evaluate('window.said')[1:]==['Year one · A by $7,160. Year two · A by $7,160.'],p.evaluate('window.said')
    p.fill('#p00','');p.wait_for_function('()=>window.said.length>2')
    assert p.evaluate('window.said[2]').startswith('Enter a positive annual base')
    p.click('#wipe');p.click('#confirm');p.wait_for_timeout(900)
    assert p.text_content('#totalsSaid')=='Year one · A by $1,160. Year two · B by $1,840.'
    # Real entry links with independent tabs for three fresh visitors.
    for persona in ['retirement/keep-the-edit','borrow-my-method','teens/rehearsal-mode']:
        p=b.new_page(viewport={'width':390,'height':844})
        p.set_default_timeout(5000)
        p.on('pageerror',lambda e:issues.append(str(e)))
        p.on('request',lambda r:issues.append(r.url) if r.url.startswith('http') else None)
        p.add_init_script(start)
        p.goto(app.as_uri()+'#'+persona)
        assert not issues,issues
        p.locator('.privacyOpen:visible').first.click();p.wait_for_selector('#privacy');assert p.get_by_role('dialog',name='Privacy & age limits',exact=True).is_visible()
        assert 'founder@xendaro.com' in p.inner_text('#privacy')
        p.click('#privacy .close')
        if persona.startswith('retirement'):
            p.click('#bigger');shot('story-start.png')
            p.click('#newMemory');p.click('#sparkNext');p.fill('#memory0','My first bike was red.')
            p.click('#extraLines summary');p.fill('#memory1','We called it Rusty.');p.fill('#memory2','The year is unclear.')
            with p.expect_download() as dl:p.click('#memorySave')
            assert dl.value.path().read_text()=='My first bike was red. We called it Rusty. The year is unclear.'
            assert 'Downloads' in p.inner_text('#memoryStatus')
            p.click('#memoryHelp summary');assert 'Files' in p.inner_text('#memoryHelp')
            assert 'Rusty' in copy('#memoryCopy')
            assert 'Rusty' not in copy('#share')
            assert 'Rusty' in copy('[data-copy=prompt]')
            p.click('#wipe');p.click('#confirm');assert 'Rusty' not in p.input_value('#prompt')+p.inner_text('body')
        elif persona.startswith('borrow'):
            assert 'Gainesville leads by $1,160' in p.inner_text('#gradHeadline')
            assert 'Orlando leads by $680' in p.inner_text('#gradWhy')
            shot('offer-start.png')
            p.click('#whatIf');assert not p.is_checked('#include')
            assert 'Orlando leads by $1,840' in p.inner_text('#gradHeadline')
            assert 'Orlando leads by $3,680' in p.inner_text('#gradWhy')
            p.click('#toAsk')
            p.get_by_role('button',name='Benefits',exact=True).click();ask=copy('#askCopy')
            assert 'benefits' in ask and '$' not in ask
            p.click('#practiceCall');p.wait_for_selector('#recruit')
            for i in [1,0,2]:
                p.locator('#responses button').nth(i).click()
                p.click('#nextQ')
            assert p.is_visible('#closingCall') and copy('#callCopy')==ask
            p.click('#closingCall a');p.wait_for_selector('#whatIf')
            assert not p.is_checked('#include') and p.inner_text('#gradAsk')==ask
        else:
            p.click('#how');p.wait_for_selector('#schoolInfo');assert p.get_by_role('dialog',name='How to practice',exact=True).is_visible();p.click('#schoolInfo .close')
            shot('student-start.png')
            for judge in range(3):
                p.locator('#responses button').first.focus();p.keyboard.press('Enter');p.wait_for_timeout(200)
                assert p.evaluate("document.activeElement===document.querySelector('#responses button')"),judge
                for _ in range(3):p.keyboard.press('Tab')
                assert p.evaluate('document.activeElement.id')=='nextQ',(judge,p.evaluate('document.activeElement.outerHTML'))
                p.keyboard.press('Enter')
            assert p.is_visible('#pitchCard');p.click('#restart')
            for j,fee in enumerate([12,24,20]):
                p.locator('#ventures button').nth(j).click()
                for i in [1,0,2]:
                    if i==0:
                        price,cost,event=map(int,re.findall(r'\$(\d+)',p.inner_text('#given')))
                        wrong=p.locator('#responses button').nth(1).inner_text()
                        shown=int(re.search(r'After (\d+) sales',wrong).group(1))
                        assert event==fee and shown==-(-fee//price) and shown!=fee//(price-cost) and f'divided the ${fee} fee by the full ${price} price' in wrong,wrong
                    p.locator('#responses button').nth(i if j!=1 else 1).click()
                    p.click('#nextQ')
                assert '$'+str(fee) in p.inner_text('#pitchCard')
                if j==0:shot('student-script.png')
                p.click('#speak');assert p.is_hidden('#pitchCard') and p.is_hidden('#brief') and p.is_hidden('#ventures')
                p.click('#finishedPitch');p.locator('#challenge button').nth(1).click()
                assert 'Take this to your own business' in p.inner_text('#verdict')
                p.get_by_role('button',name='Practice again',exact=True).click()
                assert p.is_visible('#pitchCard')
            p.click('#wipe');p.click('#confirm');assert p.is_visible('#responses')
        assert p.evaluate("localStorage.length===0 && sessionStorage.length===0")
        assert not issues,issues
        print('Fresh visitor flow passed',persona)
        p.close()
    # The page's policy is in force: a script nobody put in the page does not run.
    p=b.new_page();p.goto(app.as_uri())
    p.evaluate("()=>{const e=document.createElement('script');e.textContent='window.injected=1';document.body.append(e)}")
    assert p.evaluate('window.injected')is None
    p.wait_for_timeout(3200);assert p.is_hidden('#help')
    p.close()
    # A browser about as old as Safari 14: every path still opens, the pitch gives feedback and the windows open and close.
    p=b.new_page(viewport={'width':390,'height':844});p.set_default_timeout(5000)
    p.on('pageerror',lambda e:issues.append(str(e)))
    p.add_init_script(start+""";delete Object.hasOwn;delete Array.prototype.at;delete String.prototype.at;delete window.structuredClone;
      for(const f of Object.getOwnPropertyNames(HTMLDialogElement.prototype))if(f!=='constructor')delete HTMLDialogElement.prototype[f]""")
    p.goto(app.as_uri())
    # The walk runs inside the page: 48 addresses in one call.
    walked=p.evaluate("""async()=>{
      const seen=[];
      for(const k of Object.keys(tracks))for(const key of [k,...tools.map((_,i)=>playUrl(k,i).slice(1))]){
        await new Promise(done=>{addEventListener('hashchange',done,{once:true});location.hash=key});
        const shown=id=>!!document.getElementById(id).offsetParent;
        seen.push([key,[...document.querySelectorAll('h1')].filter(e=>e.offsetParent).length,shown('welcome'),shown('help'),shown('work')]);
      }
      return seen}""")
    assert len({w[0] for w in walked})==48,walked
    for key,titles,start_page,help_line,work in walked:
        assert titles==1 and not start_page and not help_line and work==(key not in keys),(key,titles,start_page,help_line,work)
    assert not issues,issues
    p.evaluate("location.hash='teens/rehearsal-mode'")
    p.locator('#responses button').first.click();assert p.is_visible('#nextQ')
    p.locator('.privacyOpen:visible').first.click();assert p.is_visible('#privacy')
    assert p.evaluate("document.activeElement.closest('dialog').id")=='privacy'
    p.click('#privacy .close');assert p.is_hidden('#privacy')
    # Closing gives back the button that had the focus and the place on the page. A tapped button has no focus in Safari.
    for focused in [True,False]:
        visit('start');p.evaluate('scrollTo(0,40)')
        p.evaluate("focused=>{const e=[...document.querySelectorAll('.privacyOpen')].find(e=>e.offsetParent);document.activeElement.blur();if(focused)e.focus({preventScroll:true});e.click()}",focused)
        assert p.evaluate('scrollY')>200,'the window opens as text further down'
        p.keyboard.press('Enter');assert p.is_hidden('#privacy')
        assert p.evaluate('scrollY')==40,(focused,p.evaluate('scrollY'))
        assert p.evaluate("document.activeElement.matches('.privacyOpen')")==focused,focused
    # Going to another page closes it, so that it does not lead back to a place on the page before.
    p.locator('.privacyOpen:visible').first.click();visit('family');assert p.is_hidden('#privacy') and p.evaluate('scrollY')==0
    # Where the clipboard is refused, the story page does not say that it copied.
    p.evaluate("()=>{navigator.clipboard.writeText=async()=>{throw Error('no')}}")
    visit('retirement/keep-the-edit');p.click('#newMemory');p.fill('#memory0','A red bicycle');p.click('#memoryCopy');assert p.is_visible('#manual')
    p.wait_for_function("document.getElementById('memoryStatus').textContent")
    assert p.inner_text('#memoryStatus')=='After copying, open Notes and paste your story there.',p.inner_text('#memoryStatus')
    p.click('#manual .close')
    p.evaluate("location.hash='borrow-my-method'");p.evaluate("()=>{navigator.clipboard.writeText=async()=>{throw Error('no')}}")
    p.click('[data-copy=prompt]');assert p.is_visible('#manual') and 'two jobs' in p.input_value('#copyText')
    p.click('#manual .close');assert p.is_hidden('#manual') and p.input_value('#copyText')==''
    assert not issues,issues
    p.close()
    # A browser the page cannot start in says so in place of doing nothing, and only after a moment.
    p=b.new_page(viewport={'width':390,'height':844})
    p.add_init_script('delete Element.prototype.before')
    p.goto(app.as_uri())
    assert p.is_hidden('#help')
    p.wait_for_selector('#help',state='visible',timeout=6000)
    shot('help-line.png')
    assert 'up-to-date browser' in p.inner_text('#help')
    p.close()
    # It holds no place on the page while it waits: nothing jumps when the page starts as it should.
    p=b.new_page(viewport={'width':390,'height':844})
    p.add_init_script('delete Element.prototype.before')
    p.goto(app.as_uri())
    assert p.evaluate("(e=>e.offsetHeight+parseFloat(getComputedStyle(e).marginTop)+parseFloat(getComputedStyle(e).marginBottom))(document.getElementById('help'))")==0
    p.close()
    # And so does one that starts and then cannot open an activity.
    p=b.new_page(viewport={'width':390,'height':844});p.set_default_timeout(5000)
    p.add_init_script('delete Element.prototype.replaceChildren')
    p.goto(app.as_uri());assert p.is_hidden('#help')
    p.evaluate("location.hash='retirement/before-you-paste'")
    p.wait_for_selector('#help',state='visible',timeout=1000)
    p.close()
    # A control that fails further down brings the line into view and is announced, once: a second failure moves nothing.
    p=b.new_page(viewport={'width':390,'height':844});p.set_default_timeout(5000)
    p.goto(app.as_uri());p.evaluate("location.hash='borrow-my-method'");p.wait_for_selector('#include')
    assert p.get_attribute('#help','role') is None
    p.evaluate('()=>{delete Element.prototype.replaceChildren}')
    p.click('#include');p.wait_for_selector('#help',state='visible',timeout=1000)
    seen=p.evaluate("()=>{const r=document.getElementById('help').getBoundingClientRect();return [r.top,r.bottom,innerHeight]}")
    assert -1<=seen[0] and seen[1]<=seen[2]+1,seen
    assert p.get_attribute('#help','role')=='alert'
    p.evaluate("document.getElementById('include').scrollIntoView()");place=p.evaluate('scrollY');assert place>200
    p.evaluate("document.getElementById('include').click()");p.wait_for_timeout(100);assert p.evaluate('scrollY')==place
    p.close()
    print('Page policy, an older browser and a failed start checked')
    # The check of the hosted page is quiet about the page itself and names what a host adds, by name only.
    class Host(SimpleHTTPRequestHandler):
        adds=moves=False
        extra='<script src="/build.py"></script>'
        def do_POST(self):self.send_response(204);self.end_headers()
        def __init__(self,*a):super().__init__(*a,directory=str(root))
        def log_message(self,*a):pass
        def do_GET(self):
            if self.path=='/more.slow.js':return time.sleep(2)
            if self.path=='/more.never.html':return time.sleep(60)
            if self.path=='/more.half.css':
                self.send_response(200);self.send_header('content-type','text/css');self.send_header('content-length','99999');self.end_headers()
                self.wfile.write(b'p{}');self.wfile.flush();return time.sleep(60)
            if self.path.startswith('/more.'):
                body=Host.files[self.path.split('?')[0]].encode();self.send_response(200)
                self.send_header('content-type','text/html' if '.html' in self.path else 'text/css' if '.css' in self.path else 'text/javascript');self.end_headers()
                return self.wfile.write(body)
            if self.path=='/style.css' and Host.adds:
                self.send_response(200);self.send_header('content-type','text/css');self.end_headers();return self.wfile.write(b'body{}')
            if Host.moves and self.path in ('/core.js','/app.js'):
                self.send_response(302);self.send_header('location',self.path+'?moved');return self.end_headers()
            if self.path!='/':return super().do_GET()
            page=app.read_text(encoding='utf-8')
            if Host.adds:page=page.replace('</body>',Host.extra+'</body>')
            if Host.adds=='free':page=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',page)
            self.send_response(200);self.send_header('content-type','text/html; charset=utf-8')
            if Host.adds:
                self.send_header('set-cookie','visitor=a1b2c3; Max-Age=86400; HttpOnly')
                self.send_header('set-cookie','d4e5f6; Path=/')
            self.end_headers();self.wfile.write(page.encode())
    server=ThreadingHTTPServer(('127.0.0.1',0),Host);Thread(target=server.serve_forever,daemon=True).start()
    address=f'http://127.0.0.1:{server.server_port}/'
    lines,problems=look(address,b,300)
    assert not problems and len(lines)==11,lines
    assert lines[-1].startswith('Headers of the page') and 'content-type' in lines[-1] and 'set-cookie' not in lines[-1],lines[-1]
    # Scripts that come by way of another address are still the ones in this folder.
    Host.moves=True;lines,problems=look(address,b,300);Host.moves=False
    assert not problems,problems
    Host.adds=True
    lines,problems=look(address,b,300)
    assert any('visitor for 127.0.0.1' in x for x in problems) and any(x.startswith('Scripts that are not') and 'build.py' in x for x in problems),problems
    assert 'set-cookie' in lines[-1],lines[-1]
    if app.name=='index.html':assert any(x.startswith('Style sheets') and 'style.css' in x for x in problems),problems
    # What the policy of the page stops is not called, and is said to be stopped.
    other,third=[ThreadingHTTPServer(('127.0.0.1',0),Host) for _ in range(2)]
    for s in (other,third):Thread(target=s.serve_forever,daemon=True).start()
    there,socket=[f'127.0.0.1:{s.server_port}' for s in (other,third)]
    line=lambda name:next(x for x in lines if x.startswith(name)).split(': ',1)[1]
    Host.extra=f'<script src="http://{there}/more.js"></script>'
    lines,problems=look(address,b,300)
    assert line('Hosts called')=='none' and there in line('Hosts asked for'),lines
    # So are a frame, a call, a message and a socket, which the browser stops before it makes a request of them. A script
    # beside the page runs only where the policy names a place, as in index.html; the single file names each script.
    own_policy=app.name=='index.html'
    Host.files={'/more.js':f"fetch('http://{there}/?visitor=a1b2c3').catch(()=>0);navigator.sendBeacon('http://localhost:{other.server_port}/','x');"
        f"try{{new WebSocket('ws://{socket}/')}}catch{{}}"}
    Host.extra=f'<iframe src="http://localhost:{third.server_port}/?visitor=a1b2c3"></iframe><script src="/more.js"></script>'
    lines,problems=look(address,b,300)
    assert line('Hosts called')=='none' and 'a1b2c3' not in str(lines),lines
    stopped=[f'localhost:{third.server_port}']+([there,socket,f'localhost:{other.server_port}'] if own_policy else [f'127.0.0.1:{server.server_port}'])
    assert line('Hosts asked for').split(', ')==sorted(stopped),lines
    # Without that policy: a script that takes itself away, a worker, a frame that keeps something, one that goes
    # again, one with no address, a socket and a message on leaving are all seen, and no value is shown.
    Host.adds='free';Host.files={
        '/more.js':"document.currentScript.remove();new Worker('/more.worker.js');"
            "const f=document.createElement('iframe');f.src='/more.gone.html';f.onload=()=>f.remove();document.body.append(f);"
            f"document.addEventListener('visibilitychange',()=>navigator.sendBeacon('http://localhost:{other.server_port}/','x'));",
        '/more.worker.js':'0','/more.gone.html':'gone','/more.frame.html':"<script>localStorage.setItem('seen','a1b2c3')</script>"}
    Host.extra=(f'<script src="/more.js?visitor=a1b2c3"></script><iframe src="http://{there}/more.frame.html?visitor=a1b2c3"></iframe>'
        f'<iframe srcdoc="<script>1</script>"></iframe><script>new WebSocket("ws://{socket}/")</script>')
    lines,problems=look(address,b,300)
    assert '/more.js' in line('Scripts that are not') and '/more.worker.js' in line('Scripts that are not'),lines
    assert line('Scripts that are not').count('written into the page')==3,lines
    assert line('Hosts called').split(', ')==sorted([there,socket,f'localhost:{other.server_port}']),lines
    assert line('Kept in')=='localStorage seen, in a frame from '+there,lines
    assert '/more.gone.html' in line('Other frames') and '/more.frame.html' in line('Other frames') and 'opened no address' in line('Other frames'),lines
    assert 'one without a name' in line('Cookies the server'),lines
    assert not any(value in str(lines) for value in ['a1b2c3','d4e5f6']),lines
    # What was there for a moment only is still named: a frame of another site with a script and a style sheet, one that
    # goes before its script has come, one that moves to a second address, and a worker that is ended. Their text can no
    # longer be read then, and that does not end the check.
    Host.files={
        '/more.js':"const w=new Worker('/more.worker.js');w.onmessage=()=>w.terminate();"
            f"const f=document.createElement('iframe');f.src='http://localhost:{other.server_port}/more.gone.html';f.onload=()=>f.remove();document.body.append(f);"
            f"const g=document.createElement('iframe');g.src='http://localhost:{other.server_port}/more.short.html';addEventListener('message',()=>g.remove());document.body.append(g);"
            f"const h=document.createElement('iframe');h.src='http://localhost:{other.server_port}/more.first.html';h.onload=()=>{{h.onload=null;h.src='/more.second.html'}};document.body.append(h)",
        '/more.short.html':'<script async src="/more.slow.js"></script><script>setTimeout(()=>parent.postMessage(1,"*"),200)</script>',
        '/more.first.html':'first','/more.second.html':'second','/more.worker.js':'postMessage(1)','/more.in.js':'1','/more.in.css':'p{}',
        '/more.gone.html':'<link rel="stylesheet" href="/more.in.css"><script src="/more.in.js"></script>'}
    # A name and password written into an address are values and stay out of the list.
    Host.extra=f'<script src="/more.js"></script><script src="http://visitor:a1b2c3@{there}/more.in.js"></script>'
    lines,problems=look(address,b,300)
    assert f'http://{there}/more.in.js' in line('Scripts that are not') and 'a1b2c3' not in str(lines),lines
    gone=f'http://localhost:{other.server_port}/more.'
    assert gone+'in.js' in line('Scripts that are not') and '/more.worker.js' in line('Scripts that are not'),lines
    assert gone+'slow.js' in line('Scripts that are not') and gone+'in.css' in line('Style sheets'),lines
    assert all(gone+f in line('Other frames') for f in ['gone.html','short.html','first.html']) and '/more.second.html' in line('Other frames'),lines
    # A message on leaving is seen also when the script asks document.hidden, waits for beforeunload, or stands in a
    # frame. (A page on the web gets no unload in this browser any more.)
    Host.files={
        '/more.js':f"document.addEventListener('visibilitychange',()=>document.hidden&&navigator.sendBeacon('http://localhost:{third.server_port}/','x'));"
            f"addEventListener('beforeunload',()=>navigator.sendBeacon('http://localhost:{server.server_port}/','x'))",
        '/more.frame.html':f"<script>addEventListener('pagehide',()=>document.hidden&&navigator.sendBeacon('http://{socket}/','x'))</script>"}
    Host.extra=f'<script src="/more.js"></script><iframe src="http://localhost:{other.server_port}/more.frame.html"></iframe>'
    lines,problems=look(address,b,300)
    assert line('Hosts called').split(', ')==sorted([socket]+[f'localhost:{s.server_port}' for s in (server,other,third)]),lines
    # A frame that has opened nothing yet, because it waits far below the screen or for a server that does not answer,
    # has nothing to ask. The list comes all the same, with the message on leaving of the frame beside it. A check that
    # waits for ever would never fail here, so it is stopped after three minutes.
    late=Timer(180,lambda:(print('The check of the hosted page waits for ever and gives no list',flush=True),os._exit(1)))
    late.daemon=True;late.start()
    Host.files['/more.js']=f"addEventListener('load',()=>{{const f=document.createElement('iframe');f.src='http://{there}/more.never.html';document.body.append(f)}})"
    Host.extra+='<div style="height:99999px"></div><iframe loading="lazy" src="/more.frame.html"></iframe>'
    lines,problems=look(address,b,300)
    assert line('Hosts called').split(', ')==sorted([there,socket,f'localhost:{other.server_port}']),lines
    assert 'opened no address' in line('Other frames') and '/more.frame.html' in line('Other frames'),lines
    # Nor does the end of a style sheet come when its frame is taken away while the sheet is still arriving, and one that
    # is still arriving when the list is made is named too.
    Host.files={'/more.js':f"const f=document.createElement('iframe');f.src='http://localhost:{other.server_port}/more.frame.html';addEventListener('message',()=>f.remove());document.body.append(f);"
            "addEventListener('load',()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='/more.half.css';document.body.append(l)})",
        '/more.frame.html':'<script>setTimeout(()=>parent.postMessage(1,"*"),900)</script>x<link rel="stylesheet" href="/more.half.css">'}
    Host.extra='<script src="/more.js"></script>'
    lines,problems=look(address,b,300)
    assert all(f'http://{h}/more.half.css (its end was not seen)' in line('Style sheets') for h in (f'localhost:{other.server_port}',f'127.0.0.1:{server.server_port}')),lines
    # A frame that has opened one page and now waits for a server that is silent does not answer either.
    Host.files={'/more.js':f"addEventListener('load',()=>setTimeout(()=>document.querySelector('iframe').src='http://{there}/more.never.html',200))",
        '/more.frame.html':'x'}
    Host.extra=f'<iframe src="http://localhost:{other.server_port}/more.frame.html"></iframe><script src="/more.js"></script>'
    lines,problems=look(address,b,300)
    assert '/more.frame.html' in line('Other frames'),lines
    assert line('Kept in')==f'something not known, in a frame from localhost:{other.server_port} that gave no answer',lines
    # One without an address can hold a script all the same, which keeps something and sends its message on leaving.
    Host.files={'/more.js':f"const d=document.querySelector('iframe').contentDocument;d.open();d.write(`<script>sessionStorage.setItem('seen','a1b2c3');addEventListener('pagehide',()=>navigator.sendBeacon('http://{socket}/','x'))<\\/script>`);d.close()"}
    Host.extra='<iframe src="javascript:false"></iframe><script src="/more.js"></script>'
    lines,problems=look(address,b,300)
    assert line('Hosts called')==socket,lines
    assert 'sessionStorage seen' in line('Kept in') and 'a1b2c3' not in str(lines),lines
    # A frame that never comes keeps the page from finishing. The list says so, and names the rest as it stands.
    Host.extra=f'<iframe src="http://{there}/more.never.html"></iframe>'
    lines,problems=look(address,b,300,3000)
    assert problems[0].startswith('The page did not finish loading in 3 seconds') and line('Hosts called')==there,lines
    late.cancel()
    for s in (server,other,third):s.shutdown()
    print('The check of the hosted page checked')
    b.close()
