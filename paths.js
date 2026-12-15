/* SPDX-License-Identifier: Apache-2.0
   Each path uses the same seven skills with its own situations and answer keys. */
const Paths=(()=>{
  const turn=(question,fact,options,best,why)=>({question,fact,options,best,why});
  const flip=(title,fact,question,choices,first,change,second,why)=>({title,fact,question,choices,first,change,second,why});
  const yn=['Yes','No'];
  const list={
    together:{
      name:'Parents & educators',short:'Facilitation guide',color:'#ffdfab',icon:'book',
      hook:'Plan an offline discussion with seven teaching guides.',
      title:'Lead a discussion without logins.',intro:'Prepare on your device, then put it away. Each guide gives you an opening question, a common misconception and a way to check understanding.',
      start:2, lessons:[
        ['Teach an independent check','Help a group test arithmetic without a second chatbot.','A fictional quote says four identical packs of six items contain 20 items in total.','What is the best independent check?',['Arrange four groups of six counters','Ask for a more confident answer','Read the same total twice'],0,'The product is 24. A second explanation from the same source can repeat the original mistake.','Ask how many items are missing from a box that actually holds 20.','Four are missing. Have the group explain how it counted before you share the total.'],
        ['Plan a private example','Teach the same task without gathering personal details.','A colleague wants everyone to submit a screenshot from a personal account for a writing exercise.','What could you use instead?',['A real screenshot with a cropped header','A real account with a fake display name','A short fictional message printed on paper'],2,'An invented message avoids collecting information embedded in screenshots, usernames and other context.','What details does the writing task actually need?','A purpose and intended audience are usually enough. Keep personal devices closed.'],
        ['Coach an evidence check','Practice separating a quotation from a guess.','A fictional event report says “After we put up posters, attendance rose.” The summary credits the posters for all the growth.','Which conclusion can the group defend?',['The posters caused all of the change','Attendance rose after the posters went up','The posters made no difference'],1,'The report establishes a sequence. It does not isolate the effect of the posters.','Ask the group to offer a second explanation.','A schedule change could also affect turnout. Ask what additional evidence would help distinguish the explanations.'],
        ['Model a useful handoff','Keep decisions separate from tentative plans.','A group has chosen a date for a showcase but has no venue confirmation.','What belongs in a handoff to another facilitator?',['Date agreed. Venue still open. Check availability.','The showcase is fully booked.','Everyone’s contact information.'],0,'The next person needs a specific action and a clear gap.','Ask which part would become stale first.','Availability changes. Recheck it with the venue instead of treating a previous inquiry as a booking.'],
        ['Protect the author’s voice','Turn feedback into an editing rule.','A draft replaces a speaker’s everyday expression with a formal phrase. The meaning changes.','What rule could you model?',['Make every sentence formal','Keep the original expression unless the speaker asks for a change','Remove the original example'],1,'Ask permission before changing someone’s voice. Use invented dialogue when practicing.','When might a different wording be appropriate?','An author may want a formal introduction for a specific audience. Let them choose.'],
        ['Coach a pitch without a recording','Practice giving feedback on a business idea.','The group is practicing a product pitch with a fictional case. No individual scores are needed.','How can you coach the next attempt?',['Collect everyone’s video','Publish a leaderboard','Ask for one claim and the evidence behind it, then invite a retry'],2,'A live exchange gives immediate practice without a class roster, recordings or a permanent score.','Ask what would count as evidence of demand.','A sale at a known price provides different evidence from an informal preference.'],
        ['Test a change in assumptions','Design a short discussion about the limits of a claim.','The text says that up to 15 teams may be selected. Ten apply.','Does the text guarantee every team a place?',['Yes','No'],1,'A maximum is a ceiling. The selection process still matters.','Now 12 teams apply. Does the answer change?','No. Change the rule to automatic admission for the first 15 and discuss why that would matter.']
      ]
    },

    teens:{
      name:'Students & first ventures',short:'School & first projects',color:'#c9eddc',icon:'pen',
      hook:'Rehearse a business pitch and defend the numbers.',
      title:'Can I sell this idea?', intro:'Pick a business, face three judges and give your pitch out loud. Practice here with fictional numbers.',
      start:5,
      cards:[
        ['Price a sticker booth','Compare a table fee with paying a share of every sale.'],
        ['Ask for a homework hint','Keep names out and do the thinking yourself.'],
        ['Check a club deadline','Does a sign-up form guarantee a spot?'],
        ['Resume a science project','Carry observations forward without making up results.'],
        ['Keep your own voice','Make a club announcement sound like a student wrote it.'],
        ['Practice my pitch','Answer three judge questions about demand, cost and proof.'],
        ['Test a school plan','Change a deadline, a score or the rules for slides.']
      ],
      calc:{situation:'The fair offers two booth deals. You keep the same sale price and pay the same supply costs with either one. Compare only the fees.',unit:'stickers sold',a:'Flat table fee',b:'Fee per sale',rates:[[12,0],[0,1]],n:8,alt:16,max:40,tip:'A cheaper booth can still lose money. Check your selling price and supply cost too.'},
      pairs:[
        flip('Team deadline','The club accepts entries through 5 p.m. Friday. It’s 4 p.m. Friday.','Can we enter on time?',yn,0,'It is now 5:15 p.m. Friday.',1,'“Through 5” includes 5 but excludes 5:15.'),
        flip('Practice score','You need at least eight correct out of ten. You got seven.','Did you reach the goal?',yn,1,'One more answer is now counted correct.',0,'Eight meets a goal of at least eight.'),
        flip('Class presentation','Your teacher allows AI for brainstorming only. You want it to write your final slides.','Does the class rule allow that?',yn,1,'Your partner agrees to the idea.',1,'The teacher’s rule still applies. Ask your partner to help you outline your own ideas.')
      ]
    },
    college:{
      name:'College & graduation',short:'Life after college',color:'#d5e1ff',icon:'cap',
      hook:'Compare job offers or rehearse a recruiter call.',
      title:'Two job offers. Which one wins?',intro:'Compare Gainesville and Orlando, then see what changes when the signing bonus disappears.', start:0
    },
    career:{
      name:'Work & career changes',short:'At work',color:'#ffdbcc',icon:'case',
      hook:'Renegotiate a deadline or quote a side project.',
      title:'Can I push back on Friday?',intro:'Your manager needs a report. The figures arrive too late. Try three ways to agree on a useful next step.',
      start:5,
      cards:[
        ['Compare printing quotes','Find the order size where a setup fee pays off.'],
        ['Ask about a tricky client email','Remove the details a writing coach doesn’t need.'],
        ['Check a course benefit','Is the training fee fully covered?'],
        ['Pick up a career change','Connect your experience to a new field without inventing qualifications.'],
        ['Write an honest progress update','Show a manager what’s done and what’s still open.'],
        ['Renegotiate a deadline','Work out what you can realistically deliver by Friday.'],
        ['Check a work commitment','Test what changes when scope, attendance or approval changes.']
      ],
      calc:{situation:'Your side business needs printed menus. Both printers offer the same paper, timing and delivery. A charges for setup. B has a higher price per menu.',unit:'menus',a:'Print shop A',b:'Print shop B',rates:[[60,2],[0,5]],n:30,alt:10,max:80,tip:'Confirm the proof, turnaround time and price for extra revisions before quoting a customer.'},
      mask:['Client email','Rory Park · rory@example.org · Project Juniper\nWe expected the mock-up Tuesday. When can we review it?','Rory Park','Draft a courteous two-sentence reply to this fictional client. Acknowledge the delay. I can give a status update tomorrow, but the delivery date is unknown. Avoid guesses about who caused it.','Underline any accidental commitment to deliver. Replace it with a time to give an update.','Tomorrow is for the update. Leave delivery open. Remove project names as well as names and email addresses.'],
      source:['The employer pays the entire $900 course fee.','up to $1,000','Staff may apply for up to $1,000 per year for approved courses. Obtain written approval before registering.','The $900 fee fits the limit. Approval and the remaining annual allowance still matter. Ask before registering.',2],
      notes:['Move from retail operations to project coordination.','I scheduled 12 people and ran a weekly stock check.','I have never owned a project budget.','Check the role description for required software.','Suggest one truthful way to describe a transferable skill and one gap to practice.'],
      edit:['The rollout is complete and everyone is delighted.','Four of six teams are live. Two are waiting for training.','writing a progress update','give the count and the remaining obstacle. Avoid guessing how everyone feels.','Include feedback if I supply the actual comment and permission to use it.','Overstated progress'],
      role:['a team lead whose verified figures arrive Monday','my manager','a Friday deadline, a partial draft and a written recap','State the constraint, offer a useful alternative and agree on the next check-in.'],
      rounds:[
        turn('“Can I promise the client the full report Friday?”','The verified figures come Monday. You can finish the outline by Friday.',['Yes, I’ll figure it out.','That’s another team’s problem.','I can deliver the outline Friday. The verified numbers arrive Monday. Which part does the client need first?'],2,'A useful alternative gives the manager something real to offer.'),
        turn('“Could we just put estimates in the final column?”','The client needs verified totals. You have an unverified working estimate.',['I’ll mark that column pending and send the completed sections first.','Sure, nobody will notice.','The estimates are probably right.'],0,'A pending field tells readers exactly where the uncertainty remains.'),
        turn('“What should I put in my recap?”','You agreed to send an outline Friday and review timing Monday.',['Final delivery on Monday.','Outline Friday. We’ll confirm the final delivery date after reviewing Monday’s data.','We’ll do our best.'],1,'Reviewing data on Monday leaves the final delivery date open.')
      ],
      pairs:[
        flip('Client scope','The quote includes two revisions. One is done. The client requests one more.','Is this revision included?',yn,0,'Two revisions are already done.',1,'The next revision would be the third. Confirm any extra cost before doing the work.'),
        flip('Room size','The room seats 14. Sixteen people plan to attend in person.','Is there a seat for everyone?',yn,1,'Two attendees switch to video.',0,'Fourteen in-person attendees fit exactly.'),
        flip('Public case study','You have permission for a team-only demo. You want to share it at a public meetup.','Does the permission cover the meetup?',yn,1,'The team lead says the demo looks great.',1,'Positive feedback does not expand the audience named in the permission.')
      ]
    },
    family:{
      name:'Home & caregiving',short:'Home & family',color:'#e7defc',icon:'home',
      hook:'Organize family rides or check a repair quote.',
      title:'Who’s got the ride home?',intro:'Everyone remembers a different plan. Turn a family conversation into a short list of confirmed rides and one question to settle.',
      start:3,
      cards:[
        ['Price a museum pass','How many visits make an annual pass worthwhile?'],
        ['Clean up a family request','Keep the task and remove the identifying details.'],
        ['Read the repair estimate','Will the first visit cover parts too?'],
        ['Coordinate a family ride','Hand off confirmed trips and flag the ride nobody claimed.'],
        ['Write a practical group text','Replace a vague plea for help with one clear request.'],
        ['Talk about sharing tasks','Offer help while keeping the person involved in charge.'],
        ['Test a weekend plan','See how a guest, a cutoff or a cancellation changes the plan.']
      ],
      calc:{situation:'A household pass covers your whole group for a year. Day tickets cost $36 per visit for that same group. Assume no other charges or discounts.',unit:'visits this year',a:'Annual pass',b:'Day tickets',rates:[[144,0],[0,36]],n:5,alt:3,max:12,tip:'Count visits you actually expect to make. Check guest limits, closure dates and special exhibits.'},
      mask:['Family request','Pat Lane · 305-555-0117 · 10 Example Lane\nWe need a volunteer to bring folding chairs on Saturday.','Pat Lane','Turn this fictional request into one warm group text. Ask for a volunteer without including names, addresses, phone numbers or personal background.','Make it easy to say no. Leave out the reason the family needs a hand.','Keep Saturday and the chairs. There is no need to include a home address, personal story or direct number.'],
      source:['The $85 includes every replacement part.','replacement parts','The $85 visit includes diagnosis only. All replacement parts and labor beyond diagnosis are billed separately after approval.','The quote expressly puts parts outside the visit fee. Ask for the price of parts and labor before approving work.',3],
      notes:['Arrange a round trip for a relative’s Saturday community class.','A family member can drive there at 9. The class ends at noon.','Nobody has confirmed the ride home.','Ask our relative what pickup spot they prefer.','Write one short request for the return ride. Keep names and locations out.'],
      edit:['Somebody needs to start helping around here.','Could anyone cover the Saturday noon pickup? It’s fine if you can’t.','asking relatives for help','name one task and time. Give people room to decline.','If someone has already agreed, confirm the plan instead of asking everyone again.','Vague request'],
      role:['a relative organizing errands','a family member who wants a say in the plan','what support is welcome, a scheduling conflict and a change of plans','Ask what help is wanted and distinguish a possible arrangement from an agreed one.'],
      rounds:[
        turn('“Why is everyone planning my errands for me?”','A relative mentioned wanting company. They haven’t asked for anyone to take over.',['Would you like company, a ride, or time to do it on your own?','I already put you on our schedule.','Everyone agrees this is easier.'],0,'Start with the person’s preference. Company and a ride are different requests.'),
        turn('“Could you take me there and back Saturday?”','You can drive there at 9 but need to leave at 10.',['We’ll work something out.','I can drive there at 9. Shall we find a return ride together before we confirm?','Someone else can handle it.'],1,'Name the specific gap. Nobody has agreed to the second trip yet.'),
        turn('“Can we keep this out of the big family chat?”','You need one volunteer and have permission to ask a sibling privately.',['I’ll send the whole story to everyone.','I’ll forward your private message.','I’ll ask just them about the ride, then check back with you.'],2,'A narrow request respects who was invited to help and what they need to know.')
      ],
      pairs:[
        flip('Weekend guests','A guest pass covers two visitors. You are bringing two.','Does one pass cover the visitors?',yn,0,'A third guest joins.',1,'There are three visitors for two spots.'),
        flip('Pickup desk','A pickup desk closes at 6 p.m. You can get there at 6:10.','Can you get there before closing?',yn,1,'A different route saves 15 minutes.',0,'6:10 minus 15 minutes is 5:55.'),
        flip('Return ride','A neighbor offered a ride there only. You still need a ride home.','Is the return trip arranged?',yn,1,'The class now ends an hour earlier.',1,'A change of time may help someone volunteer. It still takes a yes.')
      ]
    },
    retirement:{
      name:'Retirement & hobbies',short:'New interests & old stories',color:'#f6d3df',icon:'camera',
      hook:'Write down a memory or plan a new hobby.',
      title:'Tell it the way you remember it.',intro:'Turn a memory into a short family story. Keep the parts you love and catch any details an assistant quietly added.',
      start:4,
      cards:[
        ['Pick a pottery workshop','Weigh a studio membership against paying by the class.'],
        ['Ask for help with a phone','Describe the problem without sharing account details.'],
        ['Read a travel brochure','Which meals are actually included?'],
        ['Pick up a family history project','Bring the clues along and leave the guesses open.'],
        ['Tell a family story','Keep your favorite phrase and leave the year uncertain.'],
        ['Practice a volunteer request','Try a new role without signing up for every weekend.'],
        ['Check a day out','Try a bus transfer, a walking route or a club reservation.']
      ],
      calc:{situation:'This season a studio member pays $72 to join and $12 per class. A visitor pays $24 per class. Both prices include clay and firing.',unit:'classes this season',a:'Member',b:'Visitor',rates:[[72,12],[0,24]],n:4,alt:8,max:16,tip:'Ask whether missed classes can be made up and whether unused visits carry over.'},
      mask:['Phone help','Robin West · robin@example.org · 561-555-0132\nI can see my vacation photos but can’t figure out how to put them in an album.','Robin West','Give me one small step at a time to organize photos in an album. Ask which app I use before naming any buttons. Do not ask for a login, code, screenshot or actual photo.','What should I expect to see after that step? If my screen looks different, give me a way to pause.','The assistant should ask which photo app you use and wait for your answer. Keep passwords and verification codes out of chats.'],
      source:['Breakfast is included on every morning of the tour.','Breakfast is included','Breakfast is included on days two and three. Guests arrange their own breakfast on day one and day four.','Only two mornings are included. Plan separately for day one and day four.',2],
      notes:['Identify a family photo for a private album.','The back reads “By the pier, July.” It shows two people with a red bicycle.','The year and the town are unknown.','One cousin thinks the photo is from 1962. Treat that as a lead.','Suggest two open questions I could ask without implying a date.'],
      edit:['In 1962, we took our shiny red bicycle to the pier in Miami.','I remember a red bike by the pier. We called it Old Reliable. I can’t place the year.','helping me tell a family story','keep my own expressions and flag what I’m unsure about. Never add a town, date or quotation.','If I later verify a detail, add it and tell me where it came from.','Invented details'],
      role:['a person considering a new volunteer role','a community garden coordinator','a trial visit, a regular shift and who may receive my phone number','Agree to the commitment you want and be clear about how you prefer to be reached.'],
      rounds:[
        turn('“Can we put you down for every Saturday?”','You want to try the garden once before deciding.',['Whatever you need.','Could I try one Saturday before I decide about a regular shift?','Sure, I can always cancel.'],1,'A trial visit creates room for both of you to decide.'),
        turn('“How about Saturday from eight until noon?”','You can stay from 9 to 11.',['I’ll try.','I can do the whole morning.','I can do 9 to 11. Is there a task that fits those hours?'],2,'A specific window helps the coordinator find a suitable task.'),
        turn('“May I put your number in our public volunteer directory?”','You’d prefer direct email from the coordinator only.',['Please leave me out of the directory. Could you email me directly?','Only if nobody calls me.','I guess everyone has to do it.'],0,'A clear alternative keeps the conversation going without agreeing to a public listing.')
      ],
      pairs:[
        flip('Bus transfer','Your bus arrives at 10:10. The next one leaves at 10:25. You want at least ten minutes to change.','Is the gap long enough?',yn,0,'The first bus is eight minutes late.',1,'The new arrival is 10:18. Seven minutes remain.'),
        flip('Walking loop','The loop is two miles. You want a walk of no more than three miles.','Does the route fit your plan?',yn,0,'A detour adds exactly one mile.',0,'Three miles is still within the limit.'),
        flip('Book club','The club needs six people to reserve a room. Five have confirmed.','Can the group reserve the room?',yn,1,'One more person confirms.',0,'Six confirmations meet the minimum.')
      ]
    }
  };
  function fees(c,n){
    const [a,b]=c.rates.map(([fixed,rate])=>fixed+n*rate);
    const lead=a===b?'Equal cost':(a<b?c.a:c.b)+' costs $'+Math.abs(a-b)+' less';
    return {a,b,lead};
  }
  return {list,fees};
})();
if(typeof module!=='undefined')module.exports=Paths;
