const {test}=require('node:test');
const assert=require('node:assert/strict');
const xo=require('./core.js');
const offers=[['61000','3000','50'],['65000','0','230']];
test('year one vs year two',()=>{
 const r=xo.compare(offers,true);
 assert.deepEqual(r.totals,[[63400,60400],[62240,62240]]);
 assert.deepEqual(r.leads,['A by $1,160','B by $1,840']);
});
test('omit the bonus',()=>assert.deepEqual(xo.compare(offers,false).leads,['B by $1,840','B by $1,840']));
test('price ties and negative subtotals',()=>assert.deepEqual(xo.compare([[10,1,10],[10,0,10]],true).leads,['A by $1','Even']));
test('malformed prices stay out',()=>{
 assert.equal(xo.dollars('$1,234'),1234);
 for(const raw of ['-2','', '1.5', '1,2', '1e3', '10000000','4,444,444,444','0'])assert.equal(xo.compare([[raw,1,1],[1,1,1]],true),null);
});
test('literal replacement does not interpret regex or replacement tokens',()=>{
 assert.equal(xo.mask('x.+ x.+ X.+','x.+','$1'),'$1 $1 X.+');
 assert.equal(xo.mask('ok','','no'),'ok');
});
test('suggestions include both contacts, deduplicated',()=>assert.deepEqual(xo.suggestions('x@y.example, 352-555-0142 x@y.example'),['x@y.example','352-555-0142']));
test('evidence requires original case and punctuation',()=>{
 assert.deepEqual(xo.excerpts('a B, C','B'),[{before:'a ',hit:'B',after:', C'}]);
 assert.equal(xo.excerpts('B','b').length,0);
 assert.equal(xo.excerpts('all all','all').length,2);
 assert.equal(xo.excerpts('abc',' ').length,0);
});
test('no handoff without explicit selection',()=>{
 assert.equal(xo.note([]),'');
 assert.equal(xo.note([{approved:true,text:' '}]),'');
 assert.doesNotMatch(xo.note([{title:'Goal',text:'job',approved:true},{title:'Name',text:'Private'}]),/Private|Name/);
});
test('portable rule requires an exception',()=>{
 assert.equal(xo.rule('editing','be brief',''), '');
 assert.match(xo.rule('editing','be brief','unless requested'),/unless requested/);
});
test('three interview rounds, all paths reachable',()=>{
 assert.equal(xo.interview.length,3);
 assert.equal(xo.assess(xo.interview,xo.interview.map(q=>q.best)),3);
 assert.equal(xo.assess(xo.interview,xo.interview.map(q=>(q.best+1)%3)),0);
});
test('seven cases, answer keys and at least one invariant',()=>{
 assert.equal(xo.pairs.length,7);
 for(const p of xo.pairs)assert.ok(p.choices[p.first]&&p.choices[p.second]&&p.change&&p.why);
 assert.ok(xo.pairs.some(p=>p.first===p.second));
});
const {list,fees}=require('./paths.js');
test('six paths with seven activities and a featured activity each',()=>{
 assert.equal(Object.keys(list).length,6);
 for(const [name,p] of Object.entries(list)){
   assert.ok(p.start>=0&&p.start<7);
   if(name==='college')continue;
   assert.equal((p.lessons||p.cards).length,7);
   assert.equal(new Set((p.lessons||p.cards).map(a=>a[0])).size,7);
 }
});
test('every educator guide includes an answer and a second question',()=>{
 for(const [title,hook,story,q,answers,correct,why,next,tip] of list.together.lessons){
   assert.ok(title&&hook&&story&&q&&why&&next&&tip);
   assert.ok(answers[correct]);
 }
});
test('fees cross over at the independently calculated quantities',()=>{
 for(const [key,tie,cost] of [['teens',12,12],['family',4,144],['career',20,100],['retirement',6,144]]){
   const p=list[key].calc;
   assert.deepEqual(fees(p,tie),{a:cost,b:cost,lead:'Equal cost'});
   const low=fees(p,tie-1),high=fees(p,tie+1);
   assert.ok(low.a>low.b&&high.a<high.b);
   assert.ok(Math.min(p.n,p.alt)<tie&&Math.max(p.n,p.alt)>tie);
 }
});
test('new chat exercises have evidence, usable drafts and coaching',()=>{
 for(const d of Object.values(list).filter(t=>t.mask)){
   assert.ok(d.mask[1].includes(d.mask[2]));
   assert.ok(xo.suggestions(d.mask[1]).length);
   assert.equal(xo.excerpts(d.source[2],d.source[1]).length,1);
   assert.ok([1,2,3,4].includes(d.source[4]));
   assert.ok(xo.rule(...d.edit.slice(2,5)));
   assert.equal(d.notes.length,5);
   assert.equal(d.rounds.length,3);
   for(const r of d.rounds)assert.ok(r.options[r.best]&&r.why);
   assert.equal(d.pairs.length,3);
   assert.ok(d.pairs.some(q=>q.first===q.second)&&d.pairs.some(q=>q.first!==q.second));
   for(const q of d.pairs)assert.ok(q.choices[q.first]&&q.choices[q.second]&&q.why);
 }
});

const fs=require('node:fs'),path=require('node:path');
test('app source does not initiate network requests, browser tracking or media capture',()=>{
 for(const f of ['app.js','coaching.js','core.js','paths.js']){
  const js=fs.readFileSync(path.join(__dirname,f),'utf8');
  assert.doesNotMatch(js,/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|getUserMedia|MediaRecorder|geolocation|document\.cookie)\b/);
 }
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
 assert.match(html,/default-src 'none'/);
 assert.doesNotMatch(html,/<form\b|<iframe\b|<(script|img)[^>]+src="https?:/i);
 assert.match(html,/founder@xendaro\.com/);
});

// Browser code loaded in a sandbox with stand-in elements. Each slice runs exactly as written in app.js or coaching.js.
const vm=require('node:vm');
const source=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const slice=(src,start,end)=>{const a=src.indexOf(start),b=src.indexOf(end,a);assert.ok(a>=0&&b>a,start);return src.slice(a,b);};
function element(){
  const attrs={};
  return {attrs,hidden:false,innerHTML:'',textContent:'',children:[],
    append(...n){this.children.push(...n);},replaceChildren(){this.children=[];},
    setAttribute(k,v){attrs[k]=String(v);},getAttribute(k){return k in attrs?attrs[k]:null;},
    querySelector(){return this.jump||(this.jump=element());},focus(){this.focused=true;},scrollIntoView(){}};
}
function sandbox(track){
  const els={};
  const ctx={Paths:require('./paths.js'),XO:xo,resetters:[],sections:[],els,
    $:id=>els[id]||(els[id]=element()),
    make:(tag,text)=>{const e=element();e.tag=tag;e.textContent=text;if(tag==='section')ctx.sections.push(e);return e;}};
  vm.createContext(ctx);
  const app=source('app.js');
  vm.runInContext(slice(app,'const tools=[','let active=')+`var profile=Paths.list[${JSON.stringify(track)}];`+slice(app,'function panel(','function chat('),ctx);
  return ctx;
}
const intro=section=>section.innerHTML.match(/<p class="intro">(.*?)<\/p>/)[1];
test('each student lab keeps its own scenario',()=>{
  const ctx=sandbox('teens');
  vm.runInContext(slice(source('coaching.js'),'function schoolLab(','function mountSchool('),ctx);
  for(const i of [1,2,3,4]){
    ctx.sections.length=0;ctx.schoolLab(i);
    const text=intro(ctx.sections[0]);
    assert.doesNotMatch(text,/chat/i);
    assert.equal(ctx.sections[0].innerHTML.match(/<h1[^>]*>(.*?)<\/h1>/)[1],list.teens.cards[i][0]);
  }
  ctx.sections.length=0;ctx.schoolLab(3);
  assert.match(intro(ctx.sections[0]),/Two plants started at 4 cm/);
});
test('adult handoff panels keep the chat hint on their own paths',()=>{
  for(const [key,p] of Object.entries(list).filter(([,p])=>p.notes)){
    const ctx=sandbox(key);ctx.panel(3,'Start the next chat here.','generic','');
    assert.equal(intro(ctx.sections[0]),p.cards[3][1]+' Select just the lines you want to bring into your next chat.');
  }
});
test('the optional AI message link leaves the message box in the tab order',()=>{
  for(const ready of [true,false]){
    const ctx=sandbox('college');
    ctx.$('ready').hidden=!ready;
    ctx.panel(0,'Heading','Intro','');ctx.sections[0].jump.onclick();
    const dest=ctx.$(ready?'prompt':'blocked');
    assert.ok(dest.focused);
    assert.equal(ctx.$('prompt').getAttribute('tabindex'),null);
    if(!ready)assert.equal(dest.getAttribute('tabindex'),'-1');
  }
});
test('answered choices stay focusable and ignore further presses',()=>{
  // A disabled button drops keyboard focus to the page body. aria-disabled keeps the reader's place.
  const ctx=sandbox('college');
  vm.runInContext(slice(source('app.js'),'function choices(','let resetters='),ctx);
  const node=element();let presses=0;
  ctx.choices(node,['a','b','c'],got=>{presses++;ctx.reveal(node,got,1);});
  for(const b of node.children)b.classList={add(name){b.className=name;}};
  node.children[0].onclick();
  assert.equal(presses,1);
  assert.deepEqual(node.children.map(b=>b.className),['miss','right',undefined]);
  for(const b of node.children){
    assert.equal(b.getAttribute('aria-disabled'),'true');
    assert.ok(!b.disabled,'a disabled button cannot keep focus');
  }
  for(const b of node.children)b.onclick();
  assert.equal(presses,1);
  for(const f of ['style.css','Xendaro_Open.html'])assert.match(source(f),/button:disabled,button\[aria-disabled=true\]\{/,f);
});
test('the wrong break-even answer is the count its own slip leads to',()=>{
  // It says that the fee was divided by the full price. That division has to give the number it names.
  const ctx=sandbox('teens');let labels,answer;
  Object.assign(ctx,{put:(id,text)=>{ctx.$(id).textContent=text;},show:()=>{},reveal:()=>{},choices:(node,given,done)=>{labels=given;answer=done;}});
  vm.runInContext(slice(source('coaching.js'),'function startPitch(','function schoolLab('),ctx);
  ctx.startPitch();
  assert.equal(ctx.$('ventures').children.length,3);
  for(const business of ctx.$('ventures').children){
    business.onclick();answer(1);ctx.$('nextQ').onclick();
    const [price,cost,fee]=ctx.$('given').textContent.match(/\d+/g).map(Number);
    const right=fee/(price-cost),slip=Math.ceil(fee/price);
    assert.ok(Number.isInteger(right)&&slip!==right,business.textContent);
    assert.match(labels[0],new RegExp(`\\b${right} sales cover`),business.textContent);
    assert.equal(labels[1],`After ${slip} sales. I divided the $${fee} fee by the full $${price} price.`,business.textContent);
  }
});
test('every dialog is labelled by its own heading',()=>{
  for(const f of ['index.html','Xendaro_Open.html']){
    const dialogs=[...source(f).matchAll(/<dialog\b([^>]*)>([\s\S]*?)<\/dialog>/g)];
    assert.ok(dialogs.length>=6,f);
    for(const [,attrs,body] of dialogs){
      const id=(attrs.match(/aria-labelledby="([^"]+)"/)||[])[1];
      assert.ok(id,f+' '+attrs);
      assert.match(body,new RegExp(`<h2[^>]*\\bid="${id}"`),f+' '+id);
    }
  }
});
test('suggested contacts are masked only as whole contacts',()=>{
  let text="jo@example.org and bo.jo@example.org, 305-555-0117 and 1-305-555-0117; o'brien@example.org",seq=1;
  for(let left=xo.suggestions(text);left.length;left=xo.suggestions(text)){
    const next=xo.mask(text,left[0],'[detail '+seq+++']');
    assert.notEqual(next,text);text=next;
  }
  assert.equal(text,'[detail 1] and [detail 2], [detail 3] and [detail 4]; [detail 5]');
});
test('words typed by hand never cut into a placeholder or into a longer contact',()=>{
  // A word that is also in a placeholder: the placeholder stays whole, and the count says what will change.
  assert.equal(xo.mask('[detail 1] wrote a detail','detail','[detail 2]'),'[detail 1] wrote a [detail 2]');
  assert.equal(xo.matches('[detail 1] wrote a detail','detail'),1);
  assert.equal(xo.matches('[detail 12] and [detail 1]','1'),0);
  assert.equal(xo.matches('Call [detail 1] today','l 1] to'),0);
  // Chosen words that hold a whole placeholder can still be hidden together with it.
  assert.equal(xo.mask('Jordan [detail 1] Lee, then [detail 1] Lee','Jordan [detail 1] Lee','[detail 2]'),'[detail 2], then [detail 1] Lee');
  // A whole address or number counts only where it stands as a contact of its own.
  const two='jo@example.org and bo.jo@example.org, jo@example.org';
  assert.equal(xo.mask(two,'jo@example.org','[detail 1]'),'[detail 1] and bo.jo@example.org, [detail 1]');
  assert.equal(xo.matches(two,'jo@example.org'),2);
  assert.equal(xo.matches('bo.jo@example.org','jo@example.org'),0);
  assert.equal(xo.mask('Call 352-555-0142 or 1352-555-01427','352-555-0142','[detail 1]'),'Call [detail 1] or 1352-555-01427');
  // Anything else is still replaced wherever those exact characters stand, part of a word included.
  assert.equal(xo.mask('Ann, Annie and ann','Ann','[detail 1]'),'[detail 1], [detail 1]ie and ann');
  assert.equal(xo.mask('Room 555-0142','555-0142','$&'),'Room $&');
  for(const nothing of ['','  '])assert.deepEqual([xo.matches('a  b',nothing),xo.mask('a  b',nothing,'X')],[0,'a  b']);
});
test('an extra space or comma in the chosen words does not cut into a longer contact',()=>{
  for(const [text,word,count,result] of [
    ['Team: bo.jo@example.org and jo@example.org are on it','jo@example.org ',1,'Team: bo.jo@example.org and Xare on it'],
    ['Ask mo.ann@school.org, or ann@school.org, today','ann@school.org,',1,'Ask mo.ann@school.org, or X today'],
    ['Write jo@example.org.uk or jo@example.org',' jo@example.org',1,'Write jo@example.org.uk orX'],
    ['Call 1-305-555-0117 now, or 305-555-0117 now','305-555-0117 now',1,'Call 1-305-555-0117 now, or X'],
    ['bo.jo@example.org or al@example.org','jo@example.org or al@example.org',0,'bo.jo@example.org or al@example.org'],
    ['Only jo@example.org here','jo@example.org ',1,'Only Xhere'],
    ['jo@example.org, al@example.org; jo@example.org, al@example.org.uk','jo@example.org, al@example.org',1,'X; jo@example.org, al@example.org.uk'],
  ])assert.deepEqual([xo.matches(text,word),xo.mask(text,word,'X')],[count,result],JSON.stringify([text,word]));
});
test('chosen words that stay in a longer address or number are counted, and choosing all of it hides it',()=>{
  for(const [text,word,count,left,all] of [
    ['Fax 0305-555-0117 now','305-555-0117',0,1,'0305-555-0117'],
    ['Fax +305-555-0117','305-555-0117',0,1,'+305-555-0117'],
    ['Call +1 305-555-0117 now','305-555-0117',0,1,'+1 305-555-0117'],
    ['Call 1352-555-01427','352-555-0142',0,1,'1352-555-01427'],
    ['Write to jo@example.org.Please reply','jo@example.org',0,1,'jo@example.org.Please'],
    ['305-555-0117 or 1-305-555-0117','305-555-0117',1,1,'1-305-555-0117'],
    ['bo.jo@example.org and jo@example.org are','jo@example.org ',1,1,'bo.jo@example.org '],
  ]){
    assert.deepEqual([xo.matches(text,word),xo.left(text,word)],[count,left],JSON.stringify([text,word]));
    // What the page counts as left is still counted once the other matches are hidden.
    assert.equal(xo.left(xo.mask(text,word,'[detail 1]'),word),left,text);
    assert.deepEqual([xo.matches(text,all),xo.left(text,all)],[1,0],all);
  }
  // Nothing is left of words that are simply hidden, are not there, or stand only in a placeholder.
  for(const [text,word] of [['Ann, Annie','Ann'],['Ann','Bo'],['[detail 1]','detail'],['a',' '],['a','']])assert.equal(xo.left(text,word),0,word);
});
test('contact suggestions find unformatted numbers and skip longer digit runs',()=>{
  assert.deepEqual(xo.suggestions('Call 3055550117 or (305) 555-0117'),['3055550117','(305) 555-0117']);
  assert.deepEqual(xo.suggestions('Account 9912345-555-0142, card 4111-1111-1111-1111'),[]);
  assert.deepEqual(xo.suggestions("Mail 'jo@example.org' or o'brien@example.org."),['jo@example.org',"o'brien@example.org"]);
  assert.equal(xo.mask('x jo@example.org $1','jo@example.org','$&'),'x $& $1');
});
test('every contact is suggested, not only the first twelve',()=>{
  const text=Array.from({length:15},(_,i)=>`u${i}@example.org`).join(' ');
  assert.equal(xo.suggestions(text).length,15);
});
test('contact suggestions stay fast on text ten times the size the box accepts',()=>{
  // The excerpt box stops at 8,000 characters. At ten times that, a search whose cost grows
  // with the square of the length takes seconds; one that grows in step stays near a millisecond.
  const inputs=["'a".repeat(40000),'a@'.repeat(40000),'1-'.repeat(40000),'a.'.repeat(40000)+'@','a'.repeat(80000),
    '-'.repeat(80000),' -'.repeat(40000),'a@'+'b.'.repeat(40000)+'1',('a@'+'b.'.repeat(30)+' ').repeat(1200),
    Array.from({length:8000},(_,i)=>'u'+i+'@ex.co').join(' '),'jo@ex.co'.repeat(10000)];
  for(const text of inputs){
    const t=process.hrtime.bigint();xo.suggestions(text);xo.mask(text,'jo@example.org','[detail 1]');
    assert.ok(Number(process.hrtime.bigint()-t)/1e6<200,text.slice(0,6));
  }
});
test('no script needs regular-expression lookbehind, which older Safari cannot read',()=>{
  // One pattern the browser cannot parse stops the whole file from loading.
  for(const f of ['core.js','app.js','coaching.js','paths.js','Xendaro_Open.html'])assert.ok(!/\(\?<[=!]/.test(source(f)),f);
});
test('no script calls what Safari 14 does not have without asking first',()=>{
  for(const f of ['core.js','app.js','coaching.js','paths.js','Xendaro_Open.html']){
    assert.doesNotMatch(source(f),/Object\.hasOwn|\.at\(|\?\?=|\|\|=|&&=|structuredClone|\.findLast|\.toSorted/,f);
  }
  // A window opens and closes through the two helpers, which do without dialog support.
  const app=source('app.js');
  assert.equal(app.match(/\.showModal\(\)/g).length,1);
  assert.equal(app.match(/\.close\(\)/g).length,1);
  assert.doesNotMatch(source('coaching.js'),/showModal|\.close\(\)/);
  assert.match(source('style.css'),/dialog:not\(\[open\]\)\{display:none\}/);
  // A selector an older browser cannot read takes its whole rule with it, so it stands alone.
  for(const rule of source('style.css').match(/[^{}]*:has\([^{}]*\{/g)||[])assert.ok(!rule.includes(','),rule);
});
test('the help line for a browser that cannot run the page goes only when the page has started',()=>{
  const page=source('index.html'),app=source('app.js').trim();
  assert.match(page,/<p id="help" class="note">[^<]*JavaScript[^<]*<a href="https:\/\/github\.com\/xendaro1\/xendaro-open">/);
  assert.ok(app.endsWith("route();\n$('help').hidden=true;"),'the last thing the page does at the start');
});
test('an address is suggested without the punctuation in front of it',()=>{
  assert.deepEqual(xo.suggestions('Email:-jo@example.org or ...bo@example.org or .al@example.org'),['jo@example.org','bo@example.org','al@example.org']);
  assert.deepEqual(xo.suggestions('-jo@example.org\n-bo@example.org\n+ al@example.org'),['jo@example.org','bo@example.org','al@example.org']);
  assert.equal(xo.mask('Email:-jo@example.org or ...bo.jo@example.org','jo@example.org','[detail 1]'),'Email:-[detail 1] or ...bo.jo@example.org');
  assert.equal(xo.mask('Call:305-555-0117 or 1-305-555-0117','305-555-0117','[detail 1]'),'Call:[detail 1] or 1-305-555-0117');
});
test('a contact that touches the one before it is still found',()=>{
  const text="jo@example.org(305) 555-0117, bo@example.org3055550118, o'brien@example.org'al@example.org";
  assert.deepEqual(xo.suggestions(text),['jo@example.org','(305) 555-0117','bo@example.org','3055550118',"o'brien@example.org",'al@example.org']);
  assert.equal(xo.mask(text,'(305) 555-0117','[detail 1]'),"jo@example.org[detail 1], bo@example.org3055550118, o'brien@example.org'al@example.org");
  assert.equal(xo.mask(text,'al@example.org','[detail 1]'),"jo@example.org(305) 555-0117, bo@example.org3055550118, o'brien@example.org'[detail 1]");
  assert.deepEqual(xo.suggestions('30555501173055550118'),[]);
});
test('page, styles and portable build load nothing remote',()=>{
  const apis=/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|getUserMedia|MediaRecorder|geolocation|document\.cookie)\b/;
  for(const f of ['style.css','index.html','Xendaro_Open.html']){
    const text=unhashed(source(f));
    assert.doesNotMatch(text,apis,f);
    assert.doesNotMatch(text,/@import|\burl\(\s*["']?\s*(?:[a-z]+:)?\/\//,f);
    assert.doesNotMatch(text,/<(?!a\b)[a-z]+\b[^>]*\s(?:src|href|srcset|poster|data)\s*=\s*["']?\s*(?:[a-z]+:)?\/\//i,f);
    assert.doesNotMatch(text,/<(?:iframe|form|embed|object|base)\b/i,f);
  }
});
// The single file names its scripts by their hashes. A hash is any run of letters, digits, + and /, so a rebuild
// can put // or a whole word in it by chance. A check that looks for text in a page leaves the hashes out.
const unhashed=text=>text.replace(/'sha256-[\w+/]{43}='/g,"'sha256'");
const outbound=csp=>/connect-src|frame-src|worker-src|https?:|\/\/|\*/.test(unhashed(csp));
test('a script hash that holds two slashes is not taken for an address',()=>{
  const hash=`'sha256-${'FOG6iFAiiySmnHhxr4X//9J7'.padEnd(43,'a')}='`;
  assert.ok(!outbound(`script-src ${hash};`));
  for(const bad of ['//a.example','https://a.example','*',"'sha256-//a.example'"])assert.ok(outbound(`script-src ${hash} ${bad};`),bad);
});
test('the content security policy allows no outbound connections and only the page\'s own scripts',()=>{
  const {createHash}=require('node:crypto');
  for(const f of ['index.html','Xendaro_Open.html']){
    const text=source(f);
    const metas=[...text.matchAll(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/g)];
    assert.equal(metas.length,1,f);
    const csp=metas[0][1];
    assert.match(csp,/^default-src 'none';/);
    assert.ok(!outbound(csp),f+' '+csp);
    const rules=new Map(csp.split(';').map(part=>part.trim().split(/\s+/)).filter(([name])=>name).map(([name,...values])=>[name,values]));
    // The page loads its scripts as files. The single file carries them, and each is allowed by its hash alone.
    const inline=[...text.matchAll(/<script>([^]*?)<\/script>/g)].map(m=>"'sha256-"+createHash('sha256').update(m[1]).digest('base64')+"'");
    assert.equal(inline.length,f==='index.html'?0:4,f);
    assert.deepEqual(rules.get('script-src'),f==='index.html'?["'self'"]:inline,f);
    assert.doesNotMatch(text,/<[^>]+\son[a-z]+\s*=/i,f+' has an inline handler, which the policy would block');
    rules.delete('script-src');
    for(const [name,values] of rules){
      for(const v of values)assert.ok(["'none'","'self'","'unsafe-inline'",'data:'].includes(v),f+' '+name+' '+v);
      if(values.includes("'unsafe-inline'"))assert.equal(name,'style-src');
      if(values.includes('data:'))assert.equal(name,'img-src');
    }
  }
});

const os=require('node:os'),{spawnSync}=require('node:child_process');
const python=spawnSync('python3',['-c','pass']).status===0;
const sources=['index.html','style.css','core.js','paths.js','coaching.js','app.js','build.py'];
function buildCopy(edit){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'xo-build-'));
  for(const f of sources)fs.copyFileSync(path.join(__dirname,f),path.join(dir,f));
  if(edit)edit(dir);
  const out=path.join(dir,'out.html');
  const run=spawnSync('python3',['-I',path.join(dir,'build.py'),out],{encoding:'utf8'});
  return {run,out,dir};
}
test('the committed single file matches a fresh build',{skip:!python&&'python3 not found'},()=>{
  const {run,out,dir}=buildCopy();
  assert.equal(run.status,0,run.stderr);
  assert.ok(fs.readFileSync(out).equals(fs.readFileSync(path.join(__dirname,'Xendaro_Open.html'))),'run python3 -I build.py and commit Xendaro_Open.html');
  fs.rmSync(dir,{recursive:true});
});
test('the build refuses sources that could end an inline block early',{skip:!python&&'python3 not found'},()=>{
  for(const [file,bad] of [['app.js','/* </script> */'],['core.js','// </SCRIPT'],['style.css','/* </style> */'],['paths.js','/* <!-- */']]){
    const {run,out,dir}=buildCopy(d=>fs.appendFileSync(path.join(d,file),'\n'+bad+'\n'));
    assert.notEqual(run.status,0,file);
    assert.match(run.stderr,new RegExp(file.replace('.','\\.')));
    assert.ok(!fs.existsSync(out),file);
    fs.rmSync(dir,{recursive:true});
  }
});
