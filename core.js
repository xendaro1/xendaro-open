/* SPDX-License-Identifier: Apache-2.0
   Pure operations shared by the offline edition and the browser application. */
const XO = (() => {
  const money = n => '$' + n.toLocaleString('en-US');
  function dollars(raw) {
    const v = String(raw).trim().replace(/^\$/, '');
    if (!/^(?:\d{1,7}|\d{1,3}(?:,\d{3}){1,2})$/.test(v)) return null;
    const n = Number(v.replaceAll(',', ''));
    return n <= 9999999 ? n : null;
  }
  function compare(rows, includeBonus) {
    if (rows.length !== 2) return null;
    const data = rows.map(row => row.map(dollars));
    if (data.some(r => r.length!==3 || r.includes(null) || !r[0])) return null;
    const totals = data.map(([base,bonus,travel])=> {
      const later=base-12*travel;
      return [later+(includeBonus?bonus:0),later];
    });
    const leads = [0,1].map(i=>{
      const delta=totals[0][i]-totals[1][i];
      return delta===0?'Even':(delta>0?'A':'B')+' by '+money(Math.abs(delta));
    });
    return {data,totals,leads};
  }
  // A whole email address or US phone number. The pattern uses no lookbehind, which older
  // Safari cannot read. Each contact is found together with the character in front of it:
  // group 1 or 4 is that character (or the start of the text), group 2 is punctuation
  // before an address, and group 3 or 5 is the contact itself. An address can only begin
  // where no longer address could, and its name part stops at 64 characters, so hiding one
  // contact never cuts into another and the search time grows in step with the text.
  const contact=/(^|[^\w.+%'-])([.+%'-]*)(\w[\w.+%'-]{0,63}@[\w-]+(?:\.[\w-]+)*\.[a-zA-Z]{2,})|(^|[^\d+])((?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4})(?!\d)/;
  // Every contact with its position. The search starts again right after each contact,
  // so one that touches the contact before it is found like one at the start of the text.
  function contacts(text) {
    const found=[];
    for(let from=0,m;(m=contact.exec(text.slice(from)));){
      const word=m[3]||m[5];
      from+=m.index+m[0].length;
      found.push({word,at:from-word.length});
    }
    return found;
  }
  function suggestions(text) {
    return [...new Set(contacts(text).map(c=>c.word))];
  }
  // Where the chosen words stand. A whole address or number among them must be a contact of its
  // own at that place in the text, never a part of a longer one: those places are only counted,
  // in longer, so that the page can say so. Any other words count wherever those exact characters
  // are, unless that would cut into a placeholder that is already in the text.
  function places(text, selected) {
    const found=[];let longer=0;
    if(!selected.trim())return {found,longer};
    const taken=[...text.matchAll(/\[detail \d+\]/g)].map(m=>[m.index,m.index+m[0].length]);
    const held=contacts(selected),own=new Map(held.length?contacts(text).map(c=>[c.at,c.word]):[]);
    for(let at=text.indexOf(selected);at>=0;){
      const end=at+selected.length;
      const clear=taken.every(([a,b])=>end<=a||at>=b||(at<=a&&end>=b));
      const whole=clear&&held.every(c=>own.get(at+c.at)===c.word);
      if(whole)found.push(at);else if(clear)longer++;
      at=text.indexOf(selected,whole?end:at+1);
    }
    return {found,longer};
  }
  const matches=(text,selected)=>places(text,selected).found.length;
  const left=(text,selected)=>places(text,selected).longer;
  function mask(text, selected, token) {
    let out='',from=0;
    for(const at of places(text,selected).found){out+=text.slice(from,at)+token;from=at+selected.length;}
    return out+text.slice(from);
  }
  function excerpts(text, phrase) {
    const q=phrase.trim();
    const out=[];
    if (q) for(let at=text.indexOf(q); at>=0; at=text.indexOf(q,at+q.length)) {
      out.push({before:text.slice(Math.max(0,at-120),at),hit:q,after:text.slice(at+q.length,at+q.length+120)});
    }
    return out;
  }
  function note(items) {
    const use=items.filter(i=>i.approved && i.text.trim()).map(i=>i.title+' — '+i.text.trim());
    return use.length?['Help me continue this work. Use only the notes below as context.','',...use,'',
      'Flag anything that needs updating. Ask one question if necessary, then help with the next step. Draft only. Do not contact anyone.'].join('\n'):'';
  }
  function rule(when, change, exception) {
    return [when,change,exception].some(v=>!v.trim())?'':('When '+when.trim()+', '+change.trim()+'\nException — '+exception.trim());
  }
  const interview = [
    {question:'“Tell me about a time you got a group organized.”',fact:'You scheduled eight volunteers for a campus event and verified shift coverage. Nobody tracked attendance.',
      options:['“I led a successful event that doubled turnout.”','“I scheduled eight volunteers and checked that every shift was covered.”','“I’m a natural leader.”'],
      best:1,why:'A concrete action gives the interviewer something to ask about. You have no turnout data.'},
    {question:'“Can I tell the team you’ll start Monday?”',fact:'You have to check your move-out date first.',
      options:['“I need to check my move-out date. Can I confirm with you tomorrow?”','“Yes, absolutely.”','“I’m basically available.”'],
      best:0,why:'You can commit to checking a date without promising availability you haven’t confirmed.'},
    {question:'“Send your last team’s internal spreadsheet as a work sample?”',fact:'The file belongs to your former team and contains private contact details.',
      options:['“I’ll remove the emails and forward it.”','“Sure, if it stays between us.”','“I can make a sample with fictional data that shows how I organized the shifts.”'],
      best:2,why:'An original example demonstrates the skill without assuming you have permission to share the file.'}
  ];
  // Each pair changes one fact. The check is independent of an AI response.
  const pairs=[
    {title:'Job offer',fact:'A job pays a $2,400 signing bonus after 90 days. You’ve completed 60 days.',
     question:'Has the stated waiting period passed?',choices:['Yes','No'],first:1,
     change:'You’ve now worked 100 days. Everything else is unchanged.',second:0,
     why:'Passing 90 days satisfies that timing condition. Check any other conditions before counting on the money.'},
    {title:'First apartment',fact:'Apartment A is $1,250 a month plus $95 for parking. B is $1,315 with parking. You need one space.',
     question:'Which has the lower listed monthly cost?',choices:['A','B','Same cost'],first:1,
     change:'You sell your car. The $95 parking charge at A is optional and you skip it.',second:0,
     why:'With parking, A costs $1,345. Without it, A costs $1,250. B stays at $1,315.'},
    {title:'Remote work',fact:'A job listing says you may request remote work after 90 days. You’ve worked 85 days.',
     question:'Is remote work guaranteed?',choices:['Yes','No'],first:1,
     change:'You’ve worked 100 days.',second:1,
     why:'You can now request it. Permission to ask still leaves approval open.'},
    {title:'Graduation dinner',fact:'A private room costs $100 total for up to six guests. Individual seats cost $24 each. Four of you are going.',
     question:'Which costs less?',choices:['Individual seats','Private room'],first:0,
     change:'A fifth friend joins.',second:1,
     why:'Four seats cost $96. Five cost $120. The room still fits the group.'},
    {title:'Résumé',fact:'You organized sign-ups. No one measured turnout.',
     question:'Can you claim attendance rose by 20%?',choices:['Yes','No'],first:1,
     change:'The organizer provides verified counts of 100 last year and 120 this year for the same event.',second:0,
     why:'The increase is 20%. Report it separately from your role. These numbers do not show that you caused it.'},
    {title:'Moving day',fact:'A mover charges $840 plus $60 per prep hour. B charges $1,020 including prep. The job takes exactly four hours of prep.',
     question:'Which quote is guaranteed cheaper for the same work?',choices:['A','B','Neither'],first:1,
     change:'The mover corrects it to “up to four hours,” possibly zero.',second:2,
     why:'Four hours costs $1,080 at A. A cap allows $840 to $1,080, with a tie at three hours.'},
    {title:'Group photo',fact:'A photographer approves a picture for your club’s private newsletter only. You’re drafting that newsletter.',
     question:'Does this use fit the approval?',choices:['Yes','No'],first:0,
     change:'The draft will appear on your public portfolio instead.',second:1,
     why:'Changing the audience changes what you can use. Ask before including the picture publicly.'}
  ];
  function assess(questions,picks) {
    return questions.reduce((total,q,i)=>total+Number(q.best===picks[i]),0);
  }
  return {money,dollars,compare,mask,matches,left,suggestions,excerpts,note,rule,interview,pairs,assess};
})();
if (typeof module!=='undefined') module.exports=XO;
