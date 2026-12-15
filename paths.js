/* SPDX-License-Identifier: Apache-2.0
   Each path uses the same seven skills with its own situations and answer keys. */
const Paths=(()=>{
  const turn=(question,fact,options,best,why)=>({question,fact,options,best,why});
  const flip=(title,fact,question,choices,first,change,second,why)=>({title,fact,question,choices,first,change,second,why});
  const yn=['Yes','No'];
  const list={
    together:{
      name:'Kids & grown-ups', short:'Explore together', color:'#ffdfab', icon:'kite',
      hook:'Catch a robot making a mistake in a story.',
      title:'Can you fool the robot?', intro:'Read the story aloud together. Let the child pick first, then ask what clue helped. All seven games work right here.',
      start:2, lessons:[
        ['Pack a picnic','Count the fruit before you trust the robot.','Four friends need two apples each. We have six apples. The robot says we have enough.','What could you do to check?',['Count four pairs of apples','Count the lunch bags','Ask the robot to promise'],0,'Make four pairs with your fingers. We need eight apples and have six. We’re two short.','If two friends each bring one apple, do we have enough?','Yes, now we have eight. Try drawing the four pairs together.'],
        ['Invent a secret clubhouse','Make up a place for a story.','A robot wants to write about your clubhouse. It asks where you live.','What should we tell it?',['Our street and house number','Our school and class','It’s on a cloud shaped like a whale'],2,'A made-up place is all the story needs. Keep real names, addresses and school details out.','What could we call the club without using anyone’s name?','Try the Cloud Explorers. Let the child invent the club’s first rule.'],
        ['Catch the robot’s mistake','Which part of the story did it make up?','“A little fox saw muddy paw prints by the pond. A duck was swimming.” The robot says the duck made the prints.','What do we really know?',['The duck made them','The fox saw prints','The fox made them'],1,'The story says the fox saw prints. It never tells us who made them. A good answer can be “we don’t know yet.”','What new sentence would prove the duck made those prints?','Try “The fox watched the duck make those very prints.” Ask the child to invent a different ending.'],
        ['Pass a story along','Give the next storyteller a helpful clue.','A dragon is trying to return a lost red hat. The dragon has asked a mouse, who says it belongs to someone tall.','What does the next storyteller need?',['A dragon is looking for the tall owner of a red hat','The tall owner is definitely a giant','The dragon found a shoe'],0,'The first clue keeps the problem and the facts. We still get to invent the ending.','What would you ask next?','Try “Who is tall enough to see over the trees?” Take turns adding a sentence.'],
        ['Keep your funny words','Teach the robot how you tell stories.','Your story says “The frog went SPLAT!” The robot changes it to “The frog landed.” You liked SPLAT.','What rule would help next time?',['Make every word louder','Keep the funny sound words','Take out every frog'],1,'You named what made the story yours. Now the rule works for other stories too.','Tell it how to fix “The bee flew by.”','Try “The bee went BZZZ!” When might you want a quiet word instead?'],
        ['Ask for a turn','Practice a friendly request.','A friend is making a long train track with the only blue bridge. You’d like to use it too.','Which words could you try?',['Give it to me now','I never get anything','May I have a turn when your train is across?'],2,'That tells your friend what you want and gives them time to finish.','Grown-up, play the friend. Say “I need it for one more trip.”','Let the child try a reply. Then trade roles. Does everyone know when the turn changes?'],
        ['Change the ending','One new fact can change your plan.','The puppet show starts when the big clock rings. It hasn’t rung yet. The robot says the show has started.','Is the robot right?',['Yes','No'],1,'The rule says to wait for the ring.','Ding! Now the big clock rings. Has the show started?','Yes. Ask if a louder audience would have changed the answer without the bell.']
      ]
    },
    teens:{
      name:'Teens & school',short:'School & first projects',color:'#c9eddc',icon:'pen',
      hook:'Pitch a small business or ask for a hint on homework.',
      title:'Can I sell this idea?', intro:'Try a school fair pitch. A judge wants to know who would pay for your product. Practice answering without stretching the truth.',
      start:5,
      cards:[
        ['Price a sticker booth','Compare a table fee with paying a share of every sale.'],
        ['Ask for a homework hint','Keep names out and do the thinking yourself.'],
        ['Check a club deadline','Does a sign-up form guarantee a spot?'],
        ['Resume a science project','Carry observations forward without making up results.'],
        ['Keep your own voice','Make a club announcement sound like a student wrote it.'],
        ['Pitch a school fair idea','Answer three judge questions about demand, cost and proof.'],
        ['Test a school plan','Change a deadline, a score or the rules for slides.']
      ],
      calc:{situation:'The fair offers two booth deals. You keep the same sale price and pay the same supply costs with either one. Compare only the fees.',unit:'stickers sold',a:'Flat table fee',b:'Fee per sale',rates:[[12,0],[0,1]],n:8,alt:16,max:40,tip:'A cheaper booth can still lose money. Check your selling price and supply cost too.'},
      mask:['Ask for a hint','Mika Hill · mika@example.org · Blue Room School\nI got 3x + 6 = 21. I’m stuck on which step to try first.','Mika Hill','Give me one hint for the fictional practice question below. Let me try it. Do not solve it or provide work I could turn in.','I subtracted 6 on each side. What question should I ask myself next?','You should still be doing the work. With the example, subtracting 6 leaves 3x = 15. Check the class rules before using any assistant.'],
      source:['Everyone who signs up gets a seat.','sign up','Students may sign up by Friday. If more than 12 apply, the club will draw names.','Signing up by Friday puts you in the running. With more than 12 applicants, the draw decides who gets in.',2],
      notes:['Compare how tall two bean plants grew.','Both started at 4 cm. On day seven, A was 9 cm and B was 7 cm.','I don’t know whether both got the same water.','Check the measurement units in my notebook.','Ask me to calculate each change, then ask what we can conclude.'],
      edit:['Attendance at this extraordinary occasion is highly encouraged.','Want to trade books? Bring one to the library at lunch.','writing an invitation','lead with the activity, then say what to bring and when.','Keep required event wording exactly as supplied.','Stiff invitation'],
      role:['a student presenting a sticker booth at a school fair','a fair judge','possible customers, the margin on a sticker and what to try next','Separate interest from sales, count costs and test an idea before ordering more.'],
      rounds:[
        turn('“Who would buy these?”','Ten classmates saw the designs. Six picked a favorite. Nobody has paid.',['Six customers are ready to buy.','Six of ten picked a favorite. I still need to test the price.','Everybody at school likes stickers.'],1,'Choosing a design tells you about taste. Asking who will pay a stated price tests demand.'),
        turn('“You sell one for $3. How much do you keep?”','Each sticker costs $1 to make. There is also a $12 table fee for the day.',['$2 per sale before the table fee. Six sales cover that fee.','$3 on every sticker.','$2 profit no matter how many I sell.'],0,'Six times $2 covers $12. With no other costs, the seventh sale produces the first $2 of profit.'),
        turn('“Should you print 200 tonight?”','Your budget allows a ten-sticker test and one more fair next week.',['Yes, the poll proves demand.','Print 200 and see what happens.','I’ll bring ten, count actual $3 sales and use that to plan next week.'],2,'A small test gives you something measurable to bring back to a judge.')
      ],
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
      hook:'Record a favorite memory or plan a new hobby.',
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
