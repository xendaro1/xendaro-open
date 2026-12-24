"""Compare the hosted page with this folder and list what comes with it. Run it by hand before each release.

    python3 live_check.py https://the-address-of-the-page/

It opens the page once in a fresh browser, goes through every path, tells the page that the reader leaves and lists
the cookies, the keys kept in the browser, the hosts called, the frames, and the scripts and style sheets that are not
the ones in this folder. It shows names, never values, and sends nothing of its own. It sees one short visit: what
comes later, or only to some visitors, it cannot see. A page that has not finished loading after 30 seconds is listed
as it stands. Status 1 means that there is something to look at: a visitor meets it and the privacy notice has to say
so, or the page is not the one in this folder. Needs Python Playwright, like browser.py."""
import os, sys
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent
own=['core.js','paths.js','coaching.js','app.js']
paths=['college','career','home','family','retirement','teens','together']
slugs=['borrow-my-method','before-you-paste','show-me-where','pick-up-here','keep-the-edit','rehearsal-mode','one-change']
# A frame that may keep nothing refuses the question, so each place is asked by itself.
kept="""async()=>{
  const found=[],ask=async(what,names)=>{try{for(const name of await names())found.push(what+' '+name)}catch{}};
  await ask('localStorage',()=>Object.keys(localStorage));
  await ask('sessionStorage',()=>Object.keys(sessionStorage));
  await ask('indexedDB',async()=>indexedDB.databases?(await indexedDB.databases()).map(d=>d.name):[]);
  await ask('cache',()=>window.caches?caches.keys():[]);
  await ask('service worker',async()=>navigator.serviceWorker?(await navigator.serviceWorker.getRegistrations()).map(r=>r.scope):[]);
  return found}"""
# Some scripts send a last message when the reader leaves. A call from a page that has really gone cannot be
# seen from here, so the page and its frames are told that the reader leaves while they are still open.
leave="""()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});
  Object.defineProperty(document,'hidden',{value:true,configurable:true});
  document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));
  for(const name of ['beforeunload','pagehide','unload'])dispatchEvent(new Event(name))}"""
# The browser stops most calls and frames before it makes a request of them, and tells only the document.
refused="""addEventListener('securitypolicyviolation',e=>{if(e.disposition=='enforce')stoppedByPolicy(e.blockedURI)},true)"""
def mark(text):return sha256(text.replace('\r\n','\n').strip().encode()).hexdigest()
def host(address):return urlsplit(address).netloc.rpartition('@')[2] # without a name and password written before it
def place(address):
    """The address without what can hold a value about the visitor: what follows its path, a name and a password."""
    u=urlsplit(address)
    return f'{u.scheme}://{host(address)}{u.path}' if u.scheme in ('http','https') else f'one that opened no address ({u.scheme or "empty"})'
def cookie(line):
    name,sign,_=line.split(';')[0].partition('=')
    return name.strip() if sign and name.strip() else 'one without a name'
def ask(frame,script):
    """What the page in a frame answers. One that waits for a silent server never does, so it is given three seconds."""
    return frame.locator(':root').evaluate(script,timeout=3000)
def look(address,browser,wait=1500,limit=30000):
    """What a first visit to the page meets: (lines to read, problems among them)."""
    from playwright.sync_api import Error
    lines,problems=[],[]
    def say(what,found,wrong=True):
        lines.append(f"{what}: {', '.join(sorted(found)) or 'none'}")
        if found and wrong:problems.append(lines[-1])
    context=browser.new_context()
    calls,sockets,answers,whole,others,moved=[],[],[],[],[],set()
    context.on('request',lambda r:calls.append(r) if r.url.startswith('http') else None)
    context.on('response',lambda r:answers.append(r))
    context.on('requestfinished',lambda r:whole.append(r))
    def watch(p):
        p.on('websocket',lambda s:sockets.append(s.url))
        p.on('frameattached',lambda f:others.append(f))
        p.on('framenavigated',lambda f:moved.add(place(f.url)) if f.parent_frame and f.url.startswith('http') else None)
    context.on('page',watch)
    barred=[]
    context.expose_binding('stoppedByPolicy',lambda source,address:barred.append(address))
    context.add_init_script(refused)
    page=context.new_page()
    first=page.goto(address,wait_until='commit')
    try:page.wait_for_load_state('load',timeout=limit)
    except Error:
        lines.append(f'The page did not finish loading in {limit//1000} seconds, so this list may be short');problems.append(lines[-1])
    served=first.text() if first.request in whole or not problems else '' # the end of a page that stopped half-way never comes
    page.wait_for_timeout(wait)
    for route in [f'{p}/{s}' for p in paths for s in slugs]+['']:
        page.evaluate('s=>location.hash=s',route);page.wait_for_timeout(wait//50)
    for frame in page.frames:
        try:ask(frame,leave)
        except Error:pass # it went by itself, or has opened nothing yet and nobody there hears the message
    page.wait_for_timeout(wait)
    home=host(page.url)
    ours={mark((root/f).read_text(encoding='utf-8')):f for f in own+['style.css']}
    # Every script that arrived counts, also one that has left the page again or runs in a worker.
    arrived,found,strange,sheets=set(),set(),set(),set()
    for r in answers:
        kind=r.request.resource_type
        if kind not in ('script','stylesheet') or 300<=r.status<400:continue
        # The text goes with the frame, worker or window that asked for it. What cannot be read is not known to be ours.
        # Nor is it asked for before it is there in full: when its frame goes first, that never comes.
        name,unread=None,' (its end was not seen)'
        if r.request in whole:
            try:name,unread=ours.get(mark(r.body().decode('utf-8','replace'))),''
            except Error:unread=' (gone before it could be read)'
        if kind=='stylesheet':
            if name!='style.css':sheets.add(place(r.url)+unread)
            continue
        if not r.ok:continue
        if name in own:found.add(name)
        else:strange.add(place(r.url)+unread)
        # The page knows a script by the address it asked for, which may have sent the browser on to another.
        asked=r.request
        while asked:arrived.add(asked.url);asked=asked.redirected_from
    answered=[r.request for r in answers]
    for r in calls:
        if r.resource_type in ('script','stylesheet') and r.failure!='csp' and r not in answered:
            (strange if r.resource_type=='script' else sheets).add(place(r.url)+' (no answer seen)')
    stored=set()
    for frame in page.frames:
        if frame.url and not frame.url.startswith(('http','about:')):continue
        inside='' if frame==page.main_frame else ', in a frame from '+(host(frame.url) or 'the page')
        try:keys,scripts=ask(frame,kept),ask(frame,"()=>[...document.scripts].map(s=>[s.src,s.textContent])")
        except Error:
            # One that has opened nothing yet keeps nothing. It is named among the other frames.
            if frame.url:stored.add('something not known'+inside+' that gave no answer')
            continue
        stored|={k+inside for k in keys}
        for src,text in scripts:
            if src:
                if src not in arrived:strange.add(place(src))
            elif ours.get(mark(text)) in own:found.add(ours[mark(text)])
            else:strange.add('one written into the page, '+mark(text)[:12])
    framed={place(f.url) for f in others}|moved
    set_by=set()
    for r in answers:
        try:set_by|={cookie(line)+' from '+host(r.url) for line in r.header_values('set-cookie')}
        except Error:set_by.add('not known for an answer from '+host(r.url)+' that went before it could be read')
    stopped={host(r.url) for r in calls if r.failure=='csp'}|{host(a) for a in barred if host(a)}
    called={host(r.url) for r in calls if r.failure!='csp'}|{host(s) for s in sockets}
    say('Cookies',{f"{c['name'] or 'one without a name'} for {c['domain']}, "+('until the browser closes' if c['expires']<0 else 'kept after the visit') for c in context.cookies()})
    say('Cookies the server asked for',set_by)
    say('Kept in the browser',stored)
    say('Hosts called beside '+home,called-{home})
    say('Hosts asked for that the policy of the page or of a frame stopped',stopped)
    say('Scripts that are not in this folder',strange)
    say('Scripts of this folder that are not served as they are here',set(own)-found)
    say('Style sheets that are not in this folder',sheets)
    say('Other frames in the page',framed)
    same=[f for f in ['index.html','Xendaro_Open.html'] if mark((root/f).read_text(encoding='utf-8'))==mark(served)]
    lines.append('The page is '+(same[0]+' of this folder' if same else 'neither index.html nor Xendaro_Open.html of this folder' if served else 'not known: it did not arrive whole'))
    if not same:problems.append(lines[-1])
    # Not all_headers(): it also names a header that was only asked for, as set-cookie was above.
    say('Headers of the page',{h['name'].lower() for h in first.headers_array()},wrong=False)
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
