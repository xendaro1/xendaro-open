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
