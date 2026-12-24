/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
function storyStarter(){
  const panel=$('page-keep-the-edit');
  panel.querySelector('.intro').textContent='One sentence is enough. Start with a place, a sound or a saying. You can keep the whole story on this device.';
  const details=make('details','');
  const original=panel.querySelector('.sheet');
  const intro=make('section','','sheet');
  const sample=['I remember a red bike by the pier.','We called it Old Reliable.','I can’t place the year.'];
  intro.innerHTML=`<div id="memoryDemo">
    <p class="caption">An example</p>
    <blockquote>“I remember a red bike by the pier. We called it Old Reliable. I can’t place the year.”</blockquote>
    <button id="newMemory" class="btn primary">Start my story</button>
    <p class="small">Type it, or use the microphone on your keyboard if you normally dictate. Your keyboard provider may process dictation.</p>
    </div>
    <div id="storyForm" hidden>
      <h2>What comes to mind?</h2><p class="sub" id="spark">Picture a place you used to visit. What could you see from there?</p>
      <button class="link" id="sparkNext">Give me another idea</button>
      <label>My memory<textarea id="memory0" maxlength="2400" rows="4" placeholder="I remember…" autocomplete="off" spellcheck="false"></textarea></label>
      <details id="extraLines"><summary>Add a favorite phrase or an uncertain detail</summary>
      <label>A phrase I want to keep<textarea id="memory1" maxlength="600" rows="2" placeholder="We called it…" autocomplete="off" spellcheck="false"></textarea></label>
      <label>What’s still a little fuzzy?<textarea id="memory2" maxlength="600" rows="2" placeholder="I can’t quite remember…" autocomplete="off" spellcheck="false"></textarea></label></details>
      <p class="small">Leave out names, addresses and private details. Save before closing this tab.</p>
    </div>
    <div id="memoryPreview" hidden>
      <p class="caption">Your story in your words</p><p id="memoryOut" class="pre"></p>
      <div class="row"><button id="memorySave" class="btn primary">Save my story</button>
      <button id="memoryCopy" class="btn ghost">Copy my story</button></div>
      <p id="memoryStatus" role="status"></p>
      <details id="memoryHelp"><summary>Where did it go?</summary>
      <p>Look for My-family-story.txt in Downloads. On an iPhone, open Files and search for the filename. If a preview opens, choose Share, then Save to Files. On a computer check the browser’s Downloads list.</p>
      <p>You can also copy the story, open Notes, press and hold, then tap Paste.</p></details>
    </div>
    <p id="memoryTip" class="small">No recording or account needed. Keep the year open if you’re unsure.</p>`;
  details.append(make('summary','Optional practice • Catch a made-up detail'),original);
  panel.append(intro,details);
  let originalChat,writing=false,spark=0;
  const ideas=['Picture a place you used to visit. What could you see from there?','What sound meant everyone was finally home?','What did you do on the first day of a new job?','Who taught you to do something you still love?','What did the kitchen smell like on a special occasion?'];
  const read=()=>sample.map((_,i)=>val('memory'+i).trim()).filter(Boolean).join(' ');
  function redraw(){
    if(details.open)return;
    const text=read();
    $('memoryPreview').hidden=!writing||!text;
    $('memoryTip').hidden=writing;
    put('memoryOut',text);put('memoryStatus','');
    $('memorySave').disabled=$('memoryCopy').disabled=!text;
    chat(4,text?'Lightly edit this memory for a family album. Treat my text as a draft only. Keep my voice, phrases and uncertainty. Do not add a year, town, names or dialogue. Show exactly what changed.\n\n'+text:'',
      'Ask just one open question that might bring back another detail. Don’t suggest an answer.',
      'Read both versions aloud. Did a date appear from nowhere? Did it change a favorite expression? Keep only the words that feel like yours.',
      'Write one line first. You can also skip AI and keep your story here.');
  }
  function load(blank){
    writing=blank;spark=0;
    $('memoryDemo').hidden=blank;$('storyForm').hidden=!blank;
    sample.forEach((v,i)=>{set('memory'+i,blank?'':v);$('memory'+i).oninput=redraw;});
    if(!originalChat)originalChat=messages.get('keep-the-edit');redraw();
  }
  details.ontoggle=()=>{
    if(!panel.isConnected)return;
    intro.hidden=details.open;
    if(details.open){
      messages.set('keep-the-edit',originalChat);
      if(active==='keep-the-edit')showChat();
    }else{
      originalChat=messages.get('keep-the-edit');redraw();
    }
  };
  $('sparkNext').onclick=()=>{spark=(spark+1)%ideas.length;put('spark',ideas[spark]);};
  $('memoryCopy').onclick=async()=>{
    const t=read(),status=$('memoryStatus');
    await copyText(t,'Copy your words into Notes or a message.');
    if(status.isConnected&&read()===t)status.textContent=$('manual').hasAttribute('open')?'After copying, open Notes and paste your story there.':'Copied. Open Notes, press and hold, then choose Paste.';
  };
  $('memorySave').onclick=()=>{
    saveText(read(),'My-family-story.txt');
    put('memoryStatus','Look for My-family-story.txt in Downloads. Only the story above goes into the file.');
    $('memoryStatus').scrollIntoView({block:'nearest'});
  };
  $('newMemory').onclick=()=>{load(true);$('memory0').focus();$('storyForm').scrollIntoView({block:'start'});};
  resetters.push(()=>load(false));
}


function prepareGrad(){
  const wrap=make('div','','grad');
  wrap.innerHTML=`<div class="output" id="answerCard"><p class="caption">At a glance</p><h2 id="gradHeadline"></h2><p id="gradWhy"></p>
  <button id="whatIf" class="btn ghost">What if I lose the bonus?</button><button id="toAsk" class="link">Skip to my recruiter question</button></div>`;
  const page=$('page-borrow-my-method');
  page.querySelector('.sheet').before(wrap);
  page.querySelector('.intro').textContent='A Gainesville offer comes with a bonus. Orlando pays more each year. See what you keep after commuting, then practice the call.';
  const next=make('section','','sheet');next.id='nextGrad';
  next.innerHTML=`<p class="caption">Before you say yes</p><h2>Ask the recruiter</h2>
  <p>Pick what matters most. You’ll get a question to use on the call.</p>
  <div class="row" id="priorities"></div><p id="gradAsk" class="note" role="status"></p>
  <div class="row"><button class="btn ghost" id="askCopy">Copy my question</button><a class="btn primary" href="#rehearsal-mode" id="practiceCall">Practice the call</a></div>
  <p class="small">No salary figures go in the question. Nothing is sent for you.</p>`;
  page.append(next);
  const asks=[
    ['Bonus','Before I make a decision, could you confirm when the signing bonus is paid and whether I would have to repay any of it if I left during the first year?'],
    ['Commute','How many days would I be expected on site each week? Are parking or transit costs covered?'],
    ['Benefits','Could you share the employee cost of the benefits package and when coverage starts? I’d like to compare the full offer before I decide.'],
    ['Growth','What would a strong first six months look like, and when would we discuss pay and progression?']
  ];
  function choose(i){
    [...$('priorities').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    put('gradAsk',asks[i][1]);put('questionToTry',asks[i][1]);
  }
  asks.forEach(([name],i)=>{const b=make('button',name,'btn ghost');b.onclick=()=>choose(i);$('priorities').append(b);});
  $('toAsk').onclick=()=>{const target=next.querySelector('h2');target.tabIndex=-1;target.focus({preventScroll:true});next.scrollIntoView({block:'start'});};
  $('askCopy').onclick=()=>copyText($('gradAsk').textContent,'Question copied. Review it before sharing.');
  const finish=make('div','','receipt');finish.id='closingCall';finish.hidden=true;
  finish.innerHTML=`<h3>Now it’s your turn to ask.</h3><p class="sub">Say this in your own words. Leave the call with a question answered, without accepting an offer.</p><p id="questionToTry" class="note"></p>
  <div class="row"><button class="btn primary" id="callCopy">Copy my question</button><a href="#borrow-my-method" class="link">Review the offers</a></div>`;
  $('page-rehearsal-mode').querySelector('.sheet').append(finish);
  $('callCopy').onclick=()=>copyText($('questionToTry').textContent,'Your question is ready to paste. No message was sent.');
  $('whatIf').onclick=()=>{$('include').checked=!$('include').checked;$('include').onchange();};
  resetters.push(()=>choose(0));
}
function updateGrad(q,bonus,own){
  $('whatIf').hidden=!q||!q.data.some(row=>row[1]);
  if(!q){put('gradHeadline','Fill in both offers below.');put('gradWhy','Use 0 for a missing bonus or commute.');return;}
  const [[a,b],[c,d]]=q.totals;
  const names=own?['Offer A','Offer B']:['Gainesville','Orlando'];
  const result=(left,right)=>left===right?'It’s a tie':names[left>right?0:1]+' leads by '+XO.money(Math.abs(left-right));
  put('gradHeadline',result(a,c)+' in year one.');
  put('gradWhy','Year two · '+result(b,d)+'. Over both years · '+result(a+b,c+d)+'. These figures leave out taxes, benefits and housing.');
  put('whatIf',bonus?'Compare without the bonus':'Put the bonus back');
}

// Fictional cases only. No field, microphone, upload or outbound chat in the rehearsal.
function startPitch(){
  const ventures=[
    {name:'Sticker booth',who:'Students want to spot their own water bottles in a crowded rack.',offer:'Weatherproof stickers made for reusable bottles.',test:'Six of ten classmates picked a favorite design. No one has paid.',price:3,cost:1,fee:12,cap:10,ask:'May I test ten stickers at the next school fair?',action:'Count the number sold at $3 and ask which design buyers chose.',claim:'Six classmates chose a design. We still need a sale at $3.'},
    {name:'Bike wash',who:'Weekend riders want to clean muddy bikes before loading their cars.',offer:'A quick hand wash at a trail event.',test:'Four riders asked about wait times. Nobody booked.',price:8,cost:2,fee:24,cap:5,ask:'Could we use one spot for five trial washes?',action:'Count completed $8 washes and time each one.',claim:'Four people asked about timing. Nobody has booked a wash.'},
    {name:'Study kits',who:'Study groups run out of supplies during review sessions.',offer:'A ready-to-use pack of note cards, pencils and tabs.',test:'A club agreed to show the sample. There are no orders yet.',price:7,cost:3,fee:20,cap:8,ask:'Can we offer eight packs at one review session?',action:'Count $7 sales and ask which supplies ran out first.',claim:'We have a demonstration spot. We still need paying buyers.'}
  ];
  panel(5,'Practice my pitch','Choose a practice business. Answer three judges, then give a 30-second pitch out loud. No mic or account needed.',`
    <div class="sheet"><p class="caption">Pick a business</p>
    <div id="ventures" class="row"></div><div id="brief" class="note"></div>
    <div class="row between"><span id="round" class="caption"></span><button class="link" id="restart">Start over</button></div>
    <h2 id="recruit" tabindex="-1"></h2><p id="given" class="sub"></p><div id="responses"></div>
    <div id="coach" role="status"></div><button class="btn primary" id="nextQ" hidden>Next question</button>
    <div id="deliver" hidden></div></div>`);
  let which=0,round=0,picks=[];
  const focus=()=>{$('recruit').focus();$('recruit').scrollIntoView({block:'start'});};
  function start(j){
    $('ventures').hidden=false;which=j;picks=[];round=0;
    [...$('ventures').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
    const v=ventures[j];
    $('brief').replaceChildren(make('strong',v.offer),make('p',v.who+' Asking price · $'+v.price+'.'));show();
  }
  function show(){
    const v=ventures[which],unit=v.price-v.cost,n=v.fee/unit;
    const math=`Each $${v.price} sale leaves $${unit} after $${v.cost} in supplies. ${n} sales cover the $${v.fee} event fee.`;
    const rounds=[
      ['“How do you know people will pay?”',v.test,['We already have customers.',v.claim,'Everyone who sees it will buy one.'],1,'Interest is a clue. A paid order at your price is stronger evidence.'],
      ['“When do you break even?”',`Price $${v.price}. Supplies $${v.cost} per sale. Event fee $${v.fee}. Assume no other costs.`,[math,`After ${Math.ceil(v.fee/v.price)} sales. I divided the $${v.fee} fee by the full $${v.price} price.`,'After the first sale, since the price covers supplies.'],0,`$${v.price} − $${v.cost} = $${unit} left per sale. $${v.fee} ÷ $${unit} = ${n} sales. The next sale earns $${unit}.`],
      ['“What do you need from me?”',`Your first test has room for ${v.cap} sales. You have one event.`,['Let’s commit to a full year.','Tell people about it and see what happens.',v.ask+' '+v.action],2,'A small request with a price and a measurement gives the judge a reason to say yes.']
    ];
    $('brief').hidden=round>0;
    const q=rounds[round];$('deliver').hidden=true;$('deliver').replaceChildren();
    $('coach').replaceChildren();$('responses').replaceChildren();$('nextQ').hidden=true;
    if(!q)return rehearse(v,math,n,unit);
    put('round','Judge '+(round+1)+' of 3');put('recruit',q[0]);put('given',q[1]);
    choices($('responses'),q[2],answer=>{
      if(picks.length!==round)return;
      picks.push(answer===q[3]);reveal($('responses'),answer,q[3]);
      $('coach').append(make('p',(picks[picks.length-1]?'Good call. ':'Try the highlighted answer. ')+q[4],'note'));
      put('nextQ',round===2?'Build my pitch':'Next judge');$('nextQ').hidden=false;
      $('nextQ').scrollIntoView({block:'nearest'});
    });
  }
  function rehearse(v,math,n,unit){
    put('round','Your turn');put('recruit','Say it in your own words.');
    put('given','Read this once. Then hide it and practice without the script. Your voice stays in the room.');
    const box=$('deliver');box.hidden=false;$('ventures').hidden=false;
    const lines=[['Problem',v.who],['Offer',v.offer],['Proof',v.claim],['Numbers',math],['Ask',v.ask]];
    box.innerHTML=`<div class="receipt" id="pitchCard"></div>
    <button class="btn primary" id="speak">Hide the script and practice</button>
    <div id="spoken" hidden><h3 tabindex="-1" id="speakTitle">Give your pitch now.</h3>
    <p>Who needs it? What do you offer? What evidence do you have? When do you break even? What are you asking for?</p>
    <button class="btn primary" id="finishedPitch">I said it out loud</button></div>
    <div id="pitchReview" hidden><h3 tabindex="-1" id="objection">One last question</h3>
    <p>If you sell just ${n-1}, do you cover the event fee?</p><div id="challenge"></div><div role="status" id="verdict"></div></div>`;
    for(const [title,body] of lines){
      $('pitchCard').append(make('strong',title),make('p',body));
    }
    $('speak').onclick=()=>{
      $('pitchCard').hidden=$('speak').hidden=$('ventures').hidden=true;$('spoken').hidden=false;$('speakTitle').focus();
    };
    $('finishedPitch').onclick=()=>{
      $('spoken').hidden=true;$('pitchReview').hidden=false;$('objection').focus();
      choices($('challenge'),['Yes, each sale leaves money.',`No, I’m $${unit} short.`],answer=>{
        reveal($('challenge'),answer,1);
        const verdict=$('verdict');
        verdict.append(make('p',`${n-1} × $${unit} = $${v.fee-unit}. That leaves a $${unit} gap. ${n} sales cover the fee.`,'note'));
        verdict.append(make('h3','Take this to your own business'),make('p','On paper, finish this sentence. “I help ___ do ___. My evidence is ___. I keep ___ per sale before fixed costs. I’m asking for ___ so I can test ___.”'));
        const detail=make('details','');detail.append(make('summary','See my practice notes'),make('p',picks.filter(Boolean).length+' of 3 on the first try. '+(picks.every(Boolean)?'Try a different business next.':'Practice these parts again — '+['customer evidence','break-even math','the ask'].filter((_,i)=>!picks[i]).join(', ')+'.')));
        const retry=make('button','Practice again','btn ghost');retry.onclick=()=>{show();focus();};
        const other=make('button','Try another business','link');other.onclick=()=>{start((which+1)%ventures.length);$('ventures').scrollIntoView();};
        const links=make('div','','row');links.append(retry,other);verdict.append(detail,links);verdict.scrollIntoView({block:'nearest'});
      });
    };
  }
  ventures.forEach((v,i)=>{const b=make('button',v.name,'btn ghost');b.onclick=()=>start(i);$('ventures').append(b);});
  $('nextQ').onclick=()=>{round++;show();focus();};$('restart').onclick=()=>start(which);
  resetters.push(()=>start(0));
}

function schoolLab(i){
  const lesson=[
    null,
    ['Ask for a homework hint','A student has a worksheet and wants help starting 3x + 6 = 21. Their name and class are at the top. No upload is needed.','Which request keeps the student in control?',['Here is my whole worksheet. Finish it.','Give me one hint for 3x + 6 = 21. Wait for me to try it.','Here is my class list. Who can answer this?'],1,'Only the equation is needed. Leave the name, class and worksheet out. Follow your teacher’s rules.','You subtract 6 from both sides. What is left?',['3x = 15','3x = 27','x = 15'],0,'3x = 15. Now try the next step on paper and substitute your answer in the original equation.'],
    ['Check a club deadline','“Students may sign up by Friday. If more than 12 apply, the club will draw names.”','An assistant says signing up guarantees a place. Which words limit that claim?',['Students may','by Friday','If more than 12 apply'],2,'A deadline sets a time. The draw still controls who gets in when demand is high.','Twenty people applied. Did you get in just by signing up early?',['Yes, the first 12 always get in.','I don’t know until the draw.'],1,'You know you could apply. Nothing promises first-come, first-served selection.'],
    ['Resume a science project','Two plants started at 4 cm. On day seven, A was 9 cm and B was 7 cm. Nobody recorded the water amounts.','Which note can you hand to a partner?',['A grew 5 cm and B grew 3 cm. We don’t know how much they were watered.','A had more water.','B grew 7 cm.'],0,'Subtract the starting height from the final height. Keep the missing evidence in the note.','What is a useful next step?',['Guess the missing amounts.','Repeat the project and measure the water.'],1,'Give a future teammate the measurements, what is missing and what you want to test next.'],
    ['Keep your own voice','Your book swap invite says “Bring one book to the library at lunch.” An assistant suggests “Attendance at this extraordinary occasion is highly encouraged.”','What got lost?',['The exact size of the group','What to bring, where and when','A promise of snacks'],1,'Polished wording can quietly remove what someone needs to do.','Which invitation would you use?',['Want to trade books? Bring one to the library at lunch.','Join our extraordinary initiative.'],0,'Use this rule on your next draft. Name the activity, the place and the time. Keep required school wording intact.']
  ][i];
  panel(i,lesson[0],lesson[1],`<div class="sheet" id="lab${i}"></div>`);
  function draw(stage){
    const box=$('lab'+i);box.replaceChildren();
    const [question,opts,answer,why]=lesson.slice(stage?6:2);
    const heading=make('h2',question);heading.tabIndex=-1;
    const answers=make('div','');const feedback=make('div','');feedback.setAttribute('role','status');
    box.append(make('p',stage?'Apply it':'Make a choice','caption'),heading,answers,feedback);
    choices(answers,opts,n=>{
      reveal(answers,n,answer);feedback.append(make('p',why,'note'));
      const next=make('button',stage?'Try again':'Try the next step','btn ghost');
      next.onclick=()=>{draw(!stage);box.querySelector('h2').focus();};
      feedback.append(next);
      if(stage){const link=make('a','Practice a business pitch','link');link.href='#teens/rehearsal-mode';feedback.append(link);}
      feedback.scrollIntoView({block:'nearest'});
    });
  }
  resetters.push(()=>draw(false));
}
function mountSchool(){
  startFees();
  $('units').readOnly=true;$('units').setAttribute('aria-label','Stickers sold. Use the plus and minus buttons to change the number.');
  [1,2,3,4].forEach(schoolLab);startPitch();startChange();
  all('#panels .jump').forEach(b=>b.remove());
}
