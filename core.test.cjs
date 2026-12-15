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
