"""Compare the hosted page with this folder and list what comes with it. Run it by hand before each release.

    python3 live_check.py https://the-address-of-the-page/

It opens the page once in a fresh browser, goes through every path and lists the cookies, the keys kept in the
browser, the hosts called and the scripts that are not the ones in this folder. It shows names, never values, and
sends nothing of its own. Status 1 means that there is something to look at: a visitor meets it and the privacy
notice has to say so, or the page is not the one in this folder. Needs Python Playwright, like browser.py."""
import os, sys
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent
own=['core.js','paths.js','coaching.js','app.js']
paths=['college','career','home','family','retirement','teens','together']
slugs=['borrow-my-method','before-you-paste','show-me-where','pick-up-here','keep-the-edit','rehearsal-mode','one-change']
kept="""async()=>[
  ...Object.keys(localStorage).map(k=>'localStorage '+k),...Object.keys(sessionStorage).map(k=>'sessionStorage '+k),
  ...(indexedDB.databases?await indexedDB.databases():[]).map(d=>'indexedDB '+d.name),
  ...(window.caches?await caches.keys():[]).map(k=>'cache '+k),
  ...(navigator.serviceWorker?await navigator.serviceWorker.getRegistrations():[]).map(r=>'service worker '+r.scope)]"""
def mark(text):return sha256(text.replace('\r\n','\n').strip().encode()).hexdigest()
def host(address):return urlsplit(address).netloc
def look(address,browser,wait=1500):
    """What a first visit to the page meets: (lines to read, problems among them)."""
    lines,problems=[],[]
    def say(what,found,wrong=True):
        lines.append(f"{what}: {', '.join(sorted(found)) or 'none'}")
        if found and wrong:problems.append(lines[-1])
    context=browser.new_context();page=context.new_page()
    hosts,bodies,set_by=set(),{},set()
    context.on('request',lambda r:hosts.add(host(r.url)) if r.url.startswith(('http','ws')) else None)
    answers=[];context.on('response',lambda r:answers.append(r))
    first=page.goto(address,wait_until='load')
    served=first.text()
    page.wait_for_timeout(wait)
    for route in [f'{p}/{s}' for p in paths for s in slugs]+['']:
        page.evaluate('s=>location.hash=s',route);page.wait_for_timeout(wait//50)
    page.wait_for_timeout(wait)
    for r in answers:
        set_by|={line.split('=')[0].strip()+' from '+host(r.url) for line in r.header_values('set-cookie')}
        if r.request.resource_type=='script' and r.ok:bodies[r.url]=r.text()
    home=host(page.url)
    say('Cookies',{f"{c['name']} for {c['domain']}, "+('until the browser closes' if c['expires']<0 else 'kept after the visit') for c in context.cookies()})
    say('Cookies the server asked for',set_by)
    say('Kept in the browser',set(page.evaluate(kept)))
    say('Hosts called beside '+home,hosts-{home})
    ours={mark((root/f).read_text(encoding='utf-8')):f for f in own}
    found,strange=set(),set()
    others=[f for f in page.frames if f!=page.main_frame]
    for frame in [f for f in page.frames if f.url.startswith('http')]:
        for src,text in frame.evaluate("()=>[...document.scripts].map(s=>[s.src,s.textContent])"):
            text=bodies.get(src,'') if src else text
            name=ours.get(mark(text))
            if name:found.add(name)
            else:strange.add(src or 'one written into the page, '+mark(text)[:12])
    say('Scripts that are not in this folder',strange)
    say('Scripts of this folder that are not served as they are here',set(own)-found)
    say('Other frames in the page',{f.url if f.url.startswith('http') else 'one the page did not let in' for f in others})
    same=[f for f in ['index.html','Xendaro_Open.html'] if mark((root/f).read_text(encoding='utf-8'))==mark(served)]
    lines.append('The page is '+(same[0]+' of this folder' if same else 'neither index.html nor Xendaro_Open.html of this folder'))
    if not same:problems.append(lines[-1])
    say('Headers of the page',set(first.all_headers()),wrong=False)
    context.close()
    return lines,problems
if __name__=='__main__':
    if len(sys.argv)!=2 or not sys.argv[1].startswith('http'):raise SystemExit(__doc__)
    from playwright.sync_api import sync_playwright
    from datetime import date
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
        lines,problems=look(sys.argv[1],b)
        b.close()
    print(f'{sys.argv[1]} on {date.today()}',*lines,sep='\n')
    print(f'{len(problems)} thing(s) to look at' if problems else 'Nothing beside the page itself')
    raise SystemExit(bool(problems))
