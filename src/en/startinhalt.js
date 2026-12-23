// English start content for a new vault: conversation guide and typical
// objections when selling a CRM. Mirrors src/startinhalt.js one to one.
//
// In memory the sections of an objection keep their German keys ("Ziel der
// Antwort" and so on), because the app addresses them by these names. When the
// note is written, src/vault.js puts the English headings into the file.

const playbook = require('./playbook');
const psychologie = require('./psychologie');

const GESCHICHTE_GERUEST = [
  '1. **Starting point** – “Let me briefly tell you about a company that started from a similar situation.”',
  '2. **Problem** – where things got stuck.',
  '3. **Decision** – what they decided to do.',
  '4. **Change** – what ran differently afterwards.',
  '5. **Result** – what concretely came out of it.',
  '6. **Hand it back** – “Which part of that would be relevant for your situation?”',
].join('\n');

const phasen = [
  {
    name: 'Opening',
    abschnitte: {
      'What this is about': 'You set the frame: advice instead of pressure. The customer should know that you want to understand first, and that you will say so openly if you are not a fit.',
      'How to proceed': '1. Say thanks briefly and make a human connection. You do not need ten minutes of small talk.\n2. Say how the conversation will run: understand first, then show something if it makes sense.\n3. Announce that you will also say openly if you are not a fit.\n4. Ask for agreement.',
      'What you can say': '“Thanks for taking the time. Today I would first like to understand where you currently stand, what you want to achieve and where the biggest challenges are. If at the end I believe we can genuinely help, I will gladly show you how. If I believe we are not a fit, I will tell you just as openly. Does that work for you?”',
      'On cold calls': 'Give your name and company, say in one sentence from the customer’s point of view why you are calling, and ask for two minutes: “Do you have two minutes so I can find out whether this is even a topic for you?”',
      'The customer is the hero': 'Your thought before the call: “I do not know yet whether I want to win this customer.” Talk about their day-to-day, not about your product.',
      Storytelling: 'No. It is too early for a story, you do not know their situation yet.',
    },
  },
  {
    name: 'Discovery',
    abschnitte: {
      'What this is about': 'Diagnosis before presentation. You want to understand what is happening right now, why it is happening, what it means and what should happen instead. The customer talks about 70 percent of the time.',
      'How to proceed': '1. **Current situation:** How do you handle this today?\n2. **Problem:** Where do you hit limits?\n3. **Cause:** Why does that happen, what have you tried?\n4. **Impact:** What does it mean for the team, revenue, time?\n5. **Personal:** What does it mean for you personally?\n6. **Urgency:** Why now?\n7. **Target picture:** What would be different in six months?\n8. **Decision:** Who is involved, is there a budget frame?',
      'What you can ask': '- “How do you handle this at the moment?”\n- “Where do you hit limits?”\n- “What happens if you change nothing?”\n- “What does that mean for you financially?”\n- “How would you notice that the solution works?”\n\nAll questions are in the small window under **Questions**.',
      'The golden rule': 'Ask, listen, go deeper, mirror, summarise, next question. When the customer says something interesting, you do not move on, you follow up: “What exactly costs the most time there?”',
      'The customer is the hero': 'You do not talk them into a problem, you find out whether one exists. Write down their words, you will need them for the summary.',
      Storytelling: 'Here the customer tells the story, including the one about the future they want. You listen and follow up.',
    },
  },
  {
    name: 'Offer',
    abschnitte: {
      'What this is about': 'You show only what is relevant for this customer, and you sell the value, not the price. Before that you summarise and get it confirmed.',
      'How to proceed': '1. **Summarise:** “May I briefly summarise to check I understood you correctly?”\n2. **Bridge:** “I see three areas where we would need to start.”\n3. **Show:** per point the chain feature, what it does, benefit, effect on the business.\n4. **Tell an example:** a real, similar company.\n5. **Calculate the value:** with their numbers, never with invented ones. The “Value” tab in the small window does the maths for you.\n6. **Name the price** and listen.',
      'What you can say': '“Right now you have X. That leads to Y. Z is especially problematic. Your goal would be A. Did I get that right?”\n\n“You told me that X matters to you. That is exactly what we built Y for.”',
      'The customer is the hero': 'Not “We have X, Y and Z”, but “with this you can …”. The customer should always understand why you are telling them something.',
      Storytelling: 'Must. A real example of a similar customer convinces more than any feature list.\n\n' + GESCHICHTE_GERUEST,
    },
  },
  {
    name: 'Decision',
    abschnitte: {
      'What this is about': 'Closing does not mean forcing someone into a yes. You check whether the customer is ready and able to decide, and you make the next step concrete.',
      'How to proceed': '1. Check the decision chain (“Value” tab): problem, cost, goal, fit, value, risk, next step. If every link holds, a yes is the logical consequence for them.\n2. Ask simply and directly for the next step.\n3. If they hesitate, do not push. Look for the missing link in the chain and ask about it.\n4. Always end with a concrete step and a date.\n5. If it is not a fit: say no honestly.',
      'What you can say': '“I think we now have a good picture of what you need and how we can support you. Would the next step for you be that we get started together?”\n\n“Then let us do this: you send us X by Wednesday, we prepare Y, and on Thursday at 2 pm we go through the next steps.”',
      'The customer is the hero': 'They decide. Your question is not “How do I get them to yes?”, but “How do I help them find out whether yes or no is right?”',
      Storytelling: 'Can. A short picture of the result helps, artificial pressure never does.',
    },
  },
];

const kundentypen = [];

const produkt = `# Product

This note is the fact base for AI drafts. The AI may only use what is written
here. The more precisely you fill it in, the better the drafts become.

## What is the product?
(fill in: one or two sentences)

## Who is it for?
(fill in)

## Pricing
- (fill in: price per seat and month, entry price)
- (term, notice period, trial: fill in)

## What the AI in the product actually does
(fill in)

## Setup and switching
(fill in: data import, duration, support)

## Data protection
(fill in: server location, data processing agreement, what happens to customer data)

## Proof
Real customer stories you are allowed to tell. Per story: who, which goal,
which obstacle, which step, which result.
(fill in)
`;

const begriffeText = require('../begriffe').startText('Glossary', 'The most important sales terms, briefly explained. Under “Glossary” you can add, change and delete your own.', [
  ['Lead', 'A potential customer who has shown interest or belongs to the target group.'],
  ['Cold calling', 'First contact with someone who does not know you yet.'],
  ['Discovery', 'The part of the conversation in which you understand the customer’s situation before you show anything.'],
  ['Qualification', 'Checking whether customer and solution fit together and whether a real possibility to buy exists.'],
  ['ICP', 'Ideal Customer Profile. The description of the customer who fits you best.'],
  ['Pain point', 'The problem that really bothers the customer and costs them time, money or nerves.'],
  ['Decision maker', 'The person who may say yes or no in the end.'],
  ['Pipeline', 'All ongoing sales opportunities, ordered by their stage.'],
  ['Demo', 'A demonstration of the solution, tailored to what the customer said beforehand.'],
  ['Objection', 'A reason the customer gives for not wanting to right now.'],
  ['Closing', 'The moment you check whether the customer is ready to decide and agree on the next step.'],
  ['Follow-up', 'Getting back in touch after a conversation, with added value instead of merely checking in.'],
  ['Onboarding', 'The first weeks after the purchase, in which the customer is made ready to go.'],
  ['Churn', 'Customers who cancel. The churn rate is their share within a period.'],
  ['Upselling', 'Offering an existing customer something larger or additional when it helps them further.'],
  ['ROI', 'Return on investment. What the customer gets back in relation to what they spend.'],
  ['CRM', 'Customer Relationship Management. A system in which contacts, conversations and sales opportunities are recorded.'],
  ['Seat', 'One user licence in a piece of software. Billing is often per seat and month.'],
  ...require('./methoden').begriffe,
  ...require('./netzwerk').begriffe,
]);

const STORY_NEIN = (grund) => `**No.** ${grund}`;
const STORY = (wann, grund) => `**${wann === 'muss' ? 'Must' : 'Can'}.** ${grund}\n\n${GESCHICHTE_GERUEST}\n\nOnly tell it with a real example.`;

function einwand(titel, zitat, aliases, phase, kategorie, a) {
  return {
    titel,
    zitat,
    aliases,
    phase,
    kategorie,
    kundentypen: [],
    storytelling: a.story[0],
    abschnitte: {
      'Ziel der Antwort': a.ziel,
      'Was dahinter steckt': psychologie.DAHINTER[titel] || '',
      Kernargumente: a.argumente.map((x, i) => `${i + 1}. **${x[0]}** – ${x[1]}`).join('\n'),
      Beispielantwort: a.antwort,
      Variationen: [...a.variationen, ...(psychologie.FOLGE[titel] || [])].map((v) => `- **${v[0]}:** ${v[1]}`).join('\n'),
      Geschichte: a.story[0] === 'nein' ? STORY_NEIN(a.story[1]) : STORY(a.story[0], a.story[1]),
      Hinweis: a.hinweis,
      'Ähnliche Einwände': (a.aehnlich || []).map((t) => `- [[${t}]]`).join('\n'),
    },
  };
}

const einwaende = [
  einwand('Not interested', 'Thanks, not interested.', ['not interested', 'no interest', 'we do not need that', 'no need'], 'Opening', 'Brush-off', {
    ziel: 'The customer is protecting their time, and that is their right. You acknowledge it and find out with a single question whether it is a real no.',
    argumente: [
      ['Their reflex is justified', 'They do not know yet what this is about. The no is aimed at the call, not at the matter.'],
      ['A question about their day', 'A question about them opens more than any argument about you.'],
      ['They may leave', 'Someone who may hang up without pressure is more likely to stay on the line.'],
    ],
    antwort: 'I understand, you were not expecting my call after all. One quick question about you, then I will leave you in peace: how do you currently keep track of which prospect needs a follow-up and when?',
    variationen: [
      ['Short', 'Understood. May I ask one question before I hang up?'],
      ['Direct', 'Not interested in the topic in general, or is it just not a good moment?'],
    ],
    story: ['nein', 'The customer has not given you any time yet. A story would feel pushy now.'],
    hinweis: 'If you hear it a second time: thank them kindly and end the call. Do not push.',
    aehnlich: ['No time', 'Send me some information'],
  }),
  einwand('No time', 'I do not have time right now.', ['no time', 'bad moment', 'in a meeting', 'busy', 'not now'], 'Opening', 'Brush-off', {
    ziel: 'Their time is valuable, and you treat it that way. You agree on a fixed appointment instead of talking on now.',
    argumente: [
      ['Their time comes first', 'Someone who accepts the time pressure immediately is remembered as pleasant.'],
      ['They pick the slot', 'Two suggestions with a time are easier to accept than “later”.'],
      ['Clear duration', '15 minutes is manageable and easy to plan.'],
    ],
    antwort: 'No problem, then I will not keep you. When would 15 minutes suit you better: tomorrow morning or Thursday afternoon?',
    variationen: [
      ['30 seconds', 'Give me 30 seconds, then you decide whether an appointment is worth it for you?'],
      ['By email', 'Shall I send you two suggested times so you can choose at your leisure?'],
    ],
    story: ['nein', 'They have no time. Anything longer than one sentence confirms their wish to hang up.'],
    hinweis: 'Put the appointment in the calendar straight away and confirm it with an invitation.',
    aehnlich: ['Not interested', 'Call me back later'],
  }),
  einwand('Send me some information', 'Just send me something.', ['send information', 'info by email', 'send me something', 'send an email', 'brochure'], 'Opening', 'Brush-off', {
    ziel: 'The customer wants to check and decide for themselves. You help by making sure they only get what matters to them, and that you have an appointment to go with it.',
    argumente: [
      ['They decide the content', 'Two questions make sure they get something useful instead of a brochure.'],
      ['An appointment with it', 'Information without an appointment ends up in the inbox.'],
    ],
    antwort: 'Gladly. So I do not send you anything unnecessary: which information would be most relevant for your decision?',
    variationen: [
      ['Next step', 'And once you have that information and it answers your questions: what would the next step look like?'],
      ['Honest', 'Will do. Quite openly: is that a polite no, or will you really look at it?'],
    ],
    story: ['nein', 'They want to end the conversation right now. Only when they answer a question is more worthwhile.'],
    hinweis: 'Often a polite brush-off. The follow-up question quickly shows whether there is real interest.',
    aehnlich: ['Not interested', 'I need to think about it'],
  }),
  einwand('We already have a CRM', 'We already have a CRM.', ['already have crm', 'use hubspot', 'use salesforce', 'use pipedrive', 'we are covered', 'have a system'], 'Discovery', 'Competition', {
    ziel: 'The customer has already taken care of the topic, and that deserves recognition. You find out what they still wish for from their system.',
    argumente: [
      ['They are ahead of most', 'Someone with a CRM knows the value and does not need convincing.'],
      ['Their wish counts', 'Almost everyone has two or three things that annoy them in the current system. They name them themselves.'],
      ['Respect their choice', 'They picked the vendor. Attack the vendor and you attack the customer.'],
    ],
    antwort: 'That is good, then you have already dealt with the topic and know what such a system should deliver. If you could change one thing about your current CRM, what would it be?',
    variationen: [
      ['With upkeep', 'How much time per week goes into keeping the data up to date?'],
      ['With usage', 'Is it really used by the whole team, or does only part of the team maintain it?'],
    ],
    story: ['kann', 'Only after they have named a weakness. Then the story of a customer who switched for exactly that reason helps.'],
    hinweis: 'Never talk down the competitor.',
    aehnlich: ['Switching is too much effort', 'We work with Excel'],
  }),
  einwand('We work with Excel', 'We do that with Excel, that is enough for us.', ['excel is enough', 'we use excel', 'spreadsheet is enough', 'outlook is enough', 'no crm needed'], 'Discovery', 'Competition', {
    ziel: 'The customer has built their own solution, and it has carried them this far. You let them discover for themselves where it reaches its limits.',
    argumente: [
      ['Their solution worked', 'Acknowledge first, then ask. Smile at their spreadsheet and you lose them.'],
      ['They find the gap themselves', 'Questions about holidays and follow-ups show them where enquiries get lost.'],
      ['Knowledge in heads', 'If someone is away, nobody knows where a customer stands.'],
    ],
    antwort: 'Many start that way, and you have obviously come a long way with it. How do you notice today that a prospect needs a follow-up?',
    variationen: [
      ['With holidays', 'What happens to the open enquiries when someone is out for two weeks?'],
      ['With a number', 'How many quotes went unanswered last month?'],
    ],
    story: ['muss', 'They consider their solution sufficient. No argument changes that, but the story of someone who thought the same does.'],
    hinweis: 'Numbers come from the customer, not from you. Ask for them instead of claiming any.',
    aehnlich: ['We already have a CRM', 'We do not need AI'],
  }),
  einwand('We do not need AI', 'AI is of no use to us.', ['do not need ai', 'sceptical about ai', 'do not trust ai', 'ai is hype', 'ai makes mistakes'], 'Discovery', 'Value', {
    ziel: 'Their scepticism is healthy. You drop the buzzword AI and talk about a piece of work that is taken off them and their team.',
    argumente: [
      ['They buy time, not technology', 'Talk about their tasks, not about AI.'],
      ['They stay in control', 'Take the worry that a machine makes mistakes seriously instead of talking it away.'],
    ],
    antwort: 'I share that scepticism about a lot of what is currently sold as AI. Let us leave the word aside for a moment: which task around your customer contacts costs your team the most time?',
    variationen: [['Short', 'Understandable. What would such a system have to do so that it really takes work off you?']],
    story: ['muss', 'AI is abstract or uncanny to them. A concrete example from the day-to-day of a similar business makes it tangible.'],
    hinweis: 'Only name concrete AI features if they are in Produkt.md.',
    aehnlich: ['Data protection and AI', 'We work with Excel'],
  }),
  einwand('Too expensive', 'That is too expensive for us right now.', ['too expensive', 'price too high', 'costs too much', 'expensive', 'pricey'], 'Offer', 'Price', {
    ziel: 'The customer watches their money, which speaks for them. You find out what they are comparing with and calculate with their own numbers.',
    argumente: [
      ['Their yardstick', 'Expensive is always expensive compared with something. They name that something themselves.'],
      ['Their gain instead of your price', 'What is a new customer worth to them? Calculate with their number, not yours.'],
      ['What doing nothing costs', 'Lost enquiries cost money too, it just does not appear on any invoice.'],
    ],
    antwort: 'I understand, and it is good that you look closely at the cost. When you say too expensive: compared with which alternative?',
    variationen: [
      ['Short', 'Too expensive compared with what?'],
      ['With their numbers', 'What is a single new customer worth to you on average? Then let us quickly run it with your numbers.'],
      ['Check', 'If we find together that the benefit justifies the investment economically: would the price still be an obstacle in principle?'],
      ['With strong resistance', 'Suppose price were not an issue: would it then be the right solution for you?'],
    ],
    story: ['muss', 'With price, what counts is proof that it pays off. The story of a customer for whom it paid off works better than any calculation of yours.'],
    hinweis: 'First clarify whether it is really about the price or whether the benefit is not clear yet. Do not offer a discount before that is clear.',
    aehnlich: ['No budget', 'I need to think about it'],
  }),
  einwand('No budget', 'We have no budget for that.', ['no budget', 'budget used up', 'no money', 'not planned', 'budget missing'], 'Offer', 'Price', {
    ziel: 'The customer plans their money responsibly. You clarify whether there really is no money, or whether the topic simply has no place in their planning yet.',
    argumente: [
      ['Their priorities', 'For urgent things a way is usually found. The question is how urgent it is for them.'],
      ['Their schedule', 'When do they plan the next budget, and who decides with them?'],
      ['Small start', 'Starting with a few seats lowers the hurdle.'],
    ],
    antwort: 'I understand, that is a fair point. Is the budget for this year fully allocated, or is customer management simply not on your list yet?',
    variationen: [
      ['With timing', 'When do you plan the budget for next quarter? Then I will get in touch at the right time.'],
      ['With a small start', 'What if you started with a small team and only expanded once it pays off for you?'],
    ],
    story: ['kann', 'If they are interested in principle: the story of a customer who started small.'],
    hinweis: 'Note who decides on the budget and when planning takes place.',
    aehnlich: ['Too expensive', 'I need to check internally'],
  }),
  einwand('Switching is too much effort', 'Switching is too much effort for us.', ['switching too much effort', 'migration', 'moving data', 'too much work', 'no capacity'], 'Offer', 'Effort & risk', {
    ziel: 'The customer protects their team from chaos. You make the worry concrete and show a safe path for exactly that part.',
    argumente: [
      ['Their worry is justified', 'Switching during day-to-day business is a risk. Acknowledge that first.'],
      ['They name the hard part', '“Too much effort” is usually a fear, not a measured effort.'],
      ['Small steps', 'One team or one process first takes the risk away.'],
    ],
    antwort: 'The worry is justified, you do not want to slow your team down in the middle of daily business. What do you picture as the most effort: moving the data, training the team, or not disrupting ongoing operations?',
    variationen: [
      ['Short', 'Which part of the switch worries you most?'],
      ['Step by step', 'How about starting with a small team and moving the rest afterwards?'],
    ],
    story: ['muss', 'Behind the objection is fear of chaos. Only someone who already has the switch behind them takes that away.'],
    hinweis: 'Only make promises about import and setup if they are in Produkt.md.',
    aehnlich: ['We already have a CRM', 'My team will not adopt it'],
  }),
  einwand('My team will not adopt it', 'My people will not use something like that in the end.', ['team will not use it', 'employees do not want it', 'adoption', 'nobody maintains it', 'people will not join in'], 'Offer', 'Effort & risk', {
    ziel: 'The customer knows their people and has probably already seen a system fail. You take that experience seriously and ask what caused it.',
    argumente: [
      ['Their experience counts', 'Many systems fail on upkeep, not on technology. They are right.'],
      ['Less typing', 'Their team joins in when the system takes work away instead of creating new work.'],
      ['Their most critical colleague', 'Someone who gets a say early carries the rollout.'],
    ],
    antwort: 'That is in fact the most common reason such systems fail, you are right about that. What was the reason last time that it was not used?',
    variationen: [['With involvement', 'Who on your team would be the most critical tester? I would like to bring them in from the start.']],
    story: ['muss', 'They have had a bad experience. Only a better experience from someone else helps against that.'],
    hinweis: 'A good opportunity to suggest a test with two users.',
    aehnlich: ['Switching is too much effort', 'We already have a CRM'],
  }),
  einwand('Data protection and AI', 'What about data protection?', ['data protection', 'gdpr', 'customer data ai', 'where is the data', 'server', 'data security', 'privacy'], 'Offer', 'Security & trust', {
    ziel: 'The customer protects their customers’ data, which is responsible. You answer factually and promise nothing that is not documented.',
    argumente: [
      ['They are already thinking about rollout', 'Someone who asks about data protection is seriously considering it. A good sign.'],
      ['Facts for their review', 'Server location, data processing agreement, handling of the data.'],
      ['In writing for them', 'What you do not know for sure, you deliver afterwards. That builds more trust than a quick answer.'],
    ],
    antwort: 'Good question, everyone who takes customer data seriously should ask it. Which point matters most to you: where the data is stored, who can access it, or what the AI does with the data? Then I will answer exactly that and send it to you in writing.',
    variationen: [['If you do not know', 'I would rather not answer that off the top of my head. I will clarify it, and you will have it in writing today.']],
    story: ['nein', 'They want facts they can check. A story feels like dodging here.'],
    hinweis: 'Never guess. The facts belong in Produkt.md, section Data protection.',
    aehnlich: ['We do not need AI', 'I need to check internally'],
  }),
  einwand('I need to check internally', 'I need to discuss this with my business partner first.', ['check internally', 'talk to my boss', 'ask management', 'ask my partner', 'cannot decide alone', 'clarify with the team'], 'Decision', 'Decision maker', {
    ziel: 'The customer now has to do the convincing themselves, namely of their partner. You equip them for it so they look good internally.',
    argumente: [
      ['They become the advocate', 'First ask whether they are convinced themselves. Only then will they stand up for it internally.'],
      ['Their partner’s question', 'What will the other person want to know? You prepare them for that.'],
      ['Joint appointment', 'That way they do not have to retell everything and do not carry the risk alone.'],
    ],
    antwort: 'That makes sense, you do not make such a decision alone. Where do you stand yourself: would you recommend it? And what will be the most important question for your partner?',
    variationen: [
      ['With an appointment', 'Shall we set up a short call with the three of us? Then you do not have to retell everything.'],
      ['With a time frame', 'By when will you have talked to each other? Then I will get in touch the day after.'],
    ],
    story: ['muss', 'They need something they can pass on. They will remember a short story, not a feature list.'],
    hinweis: 'Note the name and role of the second decision maker. Always agree on a concrete follow-up appointment.',
    aehnlich: ['I need to think about it', 'No budget'],
  }),
  einwand('I need to think about it', 'I need to think it over again.', ['think about it', 'sleep on it', 'time to think', 'think it over', 'not sure yet'], 'Decision', 'Hesitation', {
    ziel: 'The customer wants to make a good decision. You help them find the one point that is still missing.',
    argumente: [
      ['Their decision, their pace', 'Pressure prolongs the hesitation.'],
      ['Their open point', 'Behind “think about it” there is almost always a concrete question.'],
      ['A fixed next step', 'Without a date it stays at thinking.'],
    ],
    antwort: 'Of course, it has to be right for you. Which points would you still like to think about?',
    variationen: [
      ['What is missing', 'What is still missing for you to make a well-founded decision?'],
      ['With options', 'Is it more about the price, the effort, or whether it really fits you?'],
    ],
    story: ['kann', 'Only once they have named the open point. Then the story that fits exactly that point.'],
    hinweis: 'If the customer names a point, that is the real objection. Switch to it in the tree.',
    aehnlich: ['I need to check internally', 'Too expensive'],
  }),
  einwand('Call me back later', 'Call again in a few months.', ['call back later', 'in a few months', 'next year', 'next quarter', 'not a topic right now', 'other priorities'], 'Decision', 'Hesitation', {
    ziel: 'The customer has more important things on right now, and you respect that. You clarify what will change by then and agree on a fixed date.',
    argumente: [
      ['Their priorities come first', 'Acknowledge first, then ask what will be different by then.'],
      ['Their date', 'A calendar entry instead of a declaration of intent.'],
      ['What waiting costs them', 'If the problem exists today, every month costs them.'],
    ],
    antwort: 'Happy to, you clearly have more important things on your desk right now. So that I call at the right moment: what will have changed for you by then?',
    variationen: [['With a date', 'Agreed. I will note the 15th, does the morning suit you?']],
    story: ['kann', 'Briefly, if they seem open: a customer who waited and in hindsight would have done it sooner.'],
    hinweis: 'Enter the follow-up date right away. Note the reason they gave and pick it up on the next call.',
    aehnlich: ['No time', 'I need to think about it'],
  }),

  einwand('Where did you get my number', 'Where did you get my number from?', ['where number from', 'where contact from', 'who gave you my number', 'where did you get my data'], 'Opening', 'Brush-off', {
    ziel: 'The customer watches over their data, and that is their right. You answer honestly and briefly and let them decide whether to keep talking.',
    argumente: [
      ['Honest and immediate', 'A clear answer without hesitation builds trust.'],
      ['They decide', 'Offering to delete the number takes the pressure out.'],
    ],
    antwort: 'Fair question. Your number is publicly listed on your website, that is where I have it from. If you do not want to be called, I will remove you immediately. May I first say in one sentence why I am getting in touch?',
    variationen: [['Short', 'From your website. Shall I take you off the list, or may I briefly say what this is about?']],
    story: ['nein', 'They want an honest answer. Anything else feels like a distraction.'],
    hinweis: 'Only say what is true. Whoever wants to be removed is removed immediately.',
    aehnlich: ['Not interested', 'We get calls like this all the time'],
  }),
  einwand('We get calls like this all the time', 'We get calls like this every day.', ['calls all the time', 'another call', 'daily calls', 'another salesperson', 'sales call'], 'Opening', 'Brush-off', {
    ziel: 'The customer is annoyed, and rightly so. You agree with them and set yourself apart by asking instead of selling.',
    argumente: [
      ['Agree with them', 'Someone who acknowledges the annoyance is already different from the other callers.'],
      ['A question, not a pitch', 'They notice in the first sentence whether you want to push something on them.'],
    ],
    antwort: 'I believe that immediately, it would annoy me too. I do not want to push anything on you. One question, and you decide whether it is worth it: does an enquiry sometimes get lost at your company because nobody followed up?',
    variationen: [['Short', 'I understand. Then just one question, and you tell me whether I should hang up?']],
    story: ['nein', 'They are annoyed. The shorter you are, the better.'],
    hinweis: 'Do not justify yourself and do not complain about other callers.',
    aehnlich: ['Not interested', 'No time'],
  }),
  einwand('I am not the right person', 'I am not responsible for that.', ['not responsible', 'wrong contact', 'a colleague does that', 'ask someone else', 'not my area'], 'Opening', 'Decision maker', {
    ziel: 'The customer is helping you right now by not holding you up unnecessarily. You thank them and ask for the right name.',
    argumente: [
      ['They are your door opener', 'Stay friendly and you get a name and a direct line.'],
      ['Call with a referral', '“Ms X referred me to you” opens the next conversation.'],
    ],
    antwort: 'Thanks for saying so right away, that saves us both time. Who looks after how customer enquiries are followed up at your company? And may I say that you passed me on?',
    variationen: [['Short', 'Thanks. Who is the best person to turn to?']],
    story: ['nein', 'All you need here is a name.'],
    hinweis: 'Note name, role and, if possible, direct line.',
    aehnlich: ['I need to check internally', 'No time'],
  }),
  einwand('Everything is running fine', 'Things are actually running well for us.', ['running fine', 'no problem', 'we are happy', 'works for us', 'no need to change'], 'Discovery', 'Value', {
    ziel: 'The customer is proud of their business, and they may be. You ask about what works well today and let them see for themselves where there is still room.',
    argumente: [
      ['Acknowledge success', 'Someone who is doing well wants to hear that before talking about weaknesses.'],
      ['They find the gap themselves', 'One question about the best and the most annoying part is enough.'],
    ],
    antwort: 'I am glad to hear that, you do not hear it often. What works especially well for you when a new enquiry comes in? And is there a part that still gets on your nerves sometimes?',
    variationen: [['With growth', 'Great. What would happen if twice as many enquiries came in next month?']],
    story: ['kann', 'If they name a small weakness: a customer for whom things were also going well and who still gained something.'],
    hinweis: 'Do not talk them into a problem. If everything really fits, say goodbye kindly.',
    aehnlich: ['We work with Excel', 'Not interested'],
  }),
  einwand('We are too small for that', 'We are too small for that.', ['too small', 'not worth it for us', 'only three people', 'small business', 'that is for big companies'], 'Discovery', 'Value', {
    ziel: 'The customer keeps their team lean and wants no ballast. You ask how the work is distributed today instead of debating size.',
    argumente: [
      ['Small means little time', 'In a small team in particular, the hour for following up is missing.'],
      ['Their measure', 'They say themselves at what point something becomes worthwhile.'],
    ],
    antwort: 'I understand, you do not want to take on something that creates more work than it saves. Who makes sure today that no prospect is forgotten?',
    variationen: [['With a yardstick', 'At what point would something like this be worth it for you: at how many enquiries per month?']],
    story: ['muss', 'They believe this is only for big companies. Only an example from an equally small business disproves that.'],
    hinweis: 'Minimum size and entry price are in Produkt.md. Do not sugar-coat anything.',
    aehnlich: ['Too expensive', 'We work with Excel'],
  }),
  einwand('We have had bad experiences', 'We have had bad experiences with this kind of thing.', ['bad experiences', 'tried before', 'did not work', 'got burned', 'disappointed'], 'Discovery', 'Effort & risk', {
    ziel: 'The customer has paid their dues and is cautious because of it. You let them tell what happened before you suggest anything.',
    argumente: [
      ['Listen first', 'Their story shows you exactly what they never want to experience again.'],
      ['Do not defend', 'Whoever immediately says “it is different with us” sounds like the last vendor.'],
    ],
    antwort: 'I am sorry to hear that, then your caution is absolutely understandable. What happened back then?',
    variationen: [['Afterwards', 'What would have to be different this time for you to say: that was worth it?']],
    story: ['muss', 'Against a bad experience only a better one from someone else helps. But only after they have told theirs.'],
    hinweis: 'Listen for a long time. Write down their points and pick them up one by one later.',
    aehnlich: ['My team will not adopt it', 'Switching is too much effort'],
  }),
  einwand('We are building it ourselves', 'We will build that ourselves.', ['build it ourselves', 'own solution', 'our it does that', 'program it ourselves', 'in-house development'], 'Discovery', 'Competition', {
    ziel: 'The customer trusts their team with a lot, which speaks for them. You ask about effort and maintenance so they weigh it up themselves.',
    argumente: [
      ['Acknowledge their skill', 'An in-house solution is an achievement, not a mistake.'],
      ['The hidden work', 'Building is the smaller part, maintenance and further development come on top every year.'],
    ],
    antwort: 'Respect, not everyone can do that. How far along are you, and who takes care of it when that person is away or other projects take priority?',
    variationen: [['With time', 'How much time per month does your team put into maintenance that is then missing elsewhere?']],
    story: ['kann', 'A customer who built it themselves and switched later because maintenance became too much.'],
    hinweis: 'Never belittle the in-house development.',
    aehnlich: ['We already have a CRM', 'We work with Excel'],
  }),
  einwand('Our industry is different', 'That does not fit our industry.', ['industry is different', 'special in our case', 'does not fit us', 'we are a special case', 'does not work for us'], 'Discovery', 'Value', {
    ziel: 'The customer knows their business better than anyone else. You let them explain what is special about it.',
    argumente: [
      ['They are the expert', 'Asking instead of contradicting teaches you the real requirements.'],
      ['Take their specifics seriously', 'Only once you have understood them can you say whether it fits.'],
    ],
    antwort: 'That may well be, you know your industry better than I do. What runs differently for you with customer enquiries than elsewhere?',
    variationen: [['Honest', 'Could you explain it to me briefly? Then I will tell you honestly whether it fits or not.']],
    story: ['muss', 'Only an example from their or a similar industry convinces them. If there is none, say so openly.'],
    hinweis: 'If it really does not fit, say so. That earns referrals.',
    aehnlich: ['We are too small for that', 'Everything is running fine'],
  }),
  einwand('Others are cheaper', 'I can get that cheaper elsewhere.', ['cheaper elsewhere', 'competition cheaper', 'other offer cheaper', 'competitor cheaper', 'available cheaper'], 'Offer', 'Price', {
    ziel: 'The customer is comparing, and that is smart. You help them compare properly instead of defending the price.',
    argumente: [
      ['Comparing is right', 'Grant them that and you may help with the comparison.'],
      ['Like with like', 'They check for themselves whether the cheaper offer solves the same thing.'],
    ],
    antwort: 'Good that you are comparing, I would do the same. What matters most to you in the decision, apart from price? Then let us see whether the other offer covers that just as well.',
    variationen: [
      ['Short', 'What exactly is included there? Then we compare it honestly.'],
      ['If it really fits', 'If the other offer covers everything you need, you should take it. What are you still missing there?'],
    ],
    story: ['kann', 'A customer who took the cheaper option first and why they switched. Only if such a customer really exists.'],
    hinweis: 'Never talk down the competitor and do not lower the price.',
    aehnlich: ['Too expensive', 'We are still comparing offers'],
  }),
  einwand('Is there a discount', 'Can you do something about the price?', ['discount', 'reduction', 'do something about the price', 'special price', 'make it cheaper'], 'Offer', 'Price', {
    ziel: 'The customer wants a good deal and is evidently already interested. You clarify what they really need before money is discussed.',
    argumente: [
      ['Buying signal', 'Someone who asks for a discount has often already said yes inside.'],
      ['Scope instead of price', 'Fewer seats or a smaller start lower the cost without lowering the value.'],
    ],
    antwort: 'I understand that you want the best possible outcome. Before we talk about price: does the solution otherwise fit exactly the way you need it, or is there something you do not need at all?',
    variationen: [['With a small start', 'We could start with fewer seats. How many colleagues would really need it at the beginning?']],
    story: ['nein', 'They want a number. A story feels like stalling here.'],
    hinweis: 'Only promise what you are allowed to promise. Discounts, if any, are in Produkt.md.',
    aehnlich: ['Too expensive', 'No budget'],
  }),
  einwand('I want to test it first', 'Can I test it first?', ['test first', 'trial', 'trial version', 'try it out', 'demo access'], 'Offer', 'Effort & risk', {
    ziel: 'The customer wants to convince themselves, which is the best way. You make sure the test has a clear goal.',
    argumente: [
      ['They convince themselves', 'What they experience themselves they believe more than any promise.'],
      ['A test with a goal', 'Without a goal a test fizzles out.'],
    ],
    antwort: 'Good idea, that way you see for yourself whether it takes work off you. How would you recognise after two weeks that it is worth it for you?',
    variationen: [['With a date', 'Gladly. When do we look at the result together so the test does not get lost in daily business?']],
    story: ['kann', 'Briefly: how another customer set up their test.'],
    hinweis: 'Whether and for how long testing is possible is in Produkt.md.',
    aehnlich: ['I need to think about it', 'My team will not adopt it'],
  }),
  einwand('The contract term is too long', 'I do not want to commit for that long.', ['term too long', 'do not want to commit', 'cancel monthly', 'notice period', 'contract too long'], 'Offer', 'Effort & risk', {
    ziel: 'The customer wants to stay flexible, which is reasonable. You ask what exactly they want to protect themselves from.',
    argumente: [
      ['Their freedom', 'The worry is usually: what if it does not work?'],
      ['The actual risk', 'Once it is clear what they are afraid of, exactly that can be covered.'],
    ],
    antwort: 'I can well understand that, nobody likes to commit blindly. What would be your biggest worry if you committed?',
    variationen: [['With a frame', 'With which term would you feel comfortable?']],
    story: ['kann', 'A customer with the same worry and how it turned out for them.'],
    hinweis: 'Term and notice period are in Produkt.md. Do not promise anything that is not written there.',
    aehnlich: ['I want to test it first', 'I need to think about it'],
  }),
  einwand('That is too complicated', 'That is too complicated for me.', ['too complicated', 'nobody understands it', 'too many features', 'too technical', 'overwhelmed'], 'Offer', 'Effort & risk', {
    ziel: 'The customer wants it to stay simple in daily use. You ask for the one thing they really need and leave out the rest.',
    argumente: [
      ['They are right', 'If it seems complicated, you showed too much.'],
      ['One thing', 'Start with a single benefit, everything else later.'],
    ],
    antwort: 'Thanks for saying that so openly, then I showed too much at once. If it were to do just one single thing for you: which would it be?',
    variationen: [['Short', 'Which of this do you really need, and what can we leave out?']],
    story: ['muss', 'A customer without any tech experience who uses it day to day takes the fear away.'],
    hinweis: 'After that, talk only about that one thing.',
    aehnlich: ['My team will not adopt it', 'Switching is too much effort'],
  }),
  einwand('Will you still be around in a year', 'Who tells me you will still exist in a year?', ['still around', 'young company', 'startup risk', 'what if you go bust', 'do not know your company'], 'Offer', 'Security & trust', {
    ziel: 'The customer protects their business from dependence. You answer with facts and show how they can get at their data.',
    argumente: [
      ['Justified caution', 'They are entrusting you with their customer data.'],
      ['Their way out', 'Someone who knows they can take their data with them at any time decides more easily.'],
    ],
    antwort: 'That question is entirely justified, after all you are entrusting us with your customer data. What would be important for you to know so that you feel safe: who is behind us, or how you can get at your data at any time?',
    variationen: [['If you do not know', 'I would rather answer that in writing and precisely. You will have it today.']],
    story: ['nein', 'They want facts and safeguards, not a narrative.'],
    hinweis: 'Only name facts from Produkt.md. Do not claim anything about the company that you cannot back up.',
    aehnlich: ['Data protection and AI', 'The contract term is too long'],
  }),
  einwand('A feature is missing', 'It cannot do what we need.', ['feature missing', 'cannot do that', 'interface missing', 'need integration', 'missing for us'], 'Offer', 'Value', {
    ziel: 'The customer knows exactly what they need, which makes it easy. You ask what they need the feature for.',
    argumente: [
      ['The purpose behind it', 'Often the goal can be reached another way.'],
      ['Honesty', 'If it is not possible, you say so. That builds trust for later.'],
    ],
    antwort: 'Good that you say that so clearly. What exactly do you need it for in daily work? Then I can tell you honestly whether there is a way or not.',
    variationen: [['With weight', 'How important is that for you: indispensable, or would it be nice to have?']],
    story: ['nein', 'They are asking about a feature. That calls for a clear answer.'],
    hinweis: 'Never promise a feature that is not in Produkt.md.',
    aehnlich: ['Our industry is different', 'We already have a CRM'],
  }),
  einwand('We have just introduced something else', 'We have only just introduced another system.', ['just introduced', 'just switched', 'new system started', 'only just changed', 'freshly decided'], 'Offer', 'Competition', {
    ziel: 'The customer has just made a decision and wants to live with it for now. You respect that and stay in their memory as a contact.',
    argumente: [
      ['Their decision counts', 'Question it and you lose them for good.'],
      ['Come back later', 'After a few months they know what they are missing.'],
    ],
    antwort: 'Then first of all I wish you every success with it, a rollout like that is work enough. May I get in touch in six months and ask how it is going?',
    variationen: [['With a question', 'Congratulations on the decision. What was the most important reason for it?']],
    story: ['nein', 'Now is not the moment. They have just decided.'],
    hinweis: 'Put a date for the follow-up in the calendar.',
    aehnlich: ['We already have a CRM', 'Call me back later'],
  }),
  einwand('Send me a quote', 'Just send me a quote.', ['send a quote', 'written quote', 'quote by email', 'make me an offer', 'proposal'], 'Decision', 'Hesitation', {
    ziel: 'The customer wants something in writing in their hands. You make sure the quote fits them exactly and that you talk it through.',
    argumente: [
      ['Tailored to them', 'Two questions turn a standard quote into their quote.'],
      ['Go through it together', 'An appointment prevents it from lying around unread.'],
    ],
    antwort: 'Very gladly. So that it fits you exactly: for how many colleagues should it be, and what absolutely has to be in it? Then we will go through it together for ten minutes on Thursday.',
    variationen: [['Short', 'Gladly. When shall we look at it together briefly so that no question stays open?']],
    story: ['nein', 'They want a document. Deliver it and agree on the appointment.'],
    hinweis: 'Send quote and appointment on the same day.',
    aehnlich: ['Send me some information', 'I need to check internally'],
  }),
  einwand('I will get back to you', 'I will get back to you then.', ['i will get back to you', 'i will call back', 'will come back to you', 'we will be in touch'], 'Decision', 'Hesitation', {
    ziel: 'The customer wants to set the pace themselves. You let them, and still take the work of having to remember off them.',
    argumente: [
      ['Their pace', 'No pressure, but an easy suggestion.'],
      ['Take work off them', 'They have enough on their mind. You take over the reminding.'],
    ],
    antwort: 'Very gladly, entirely at your pace. So that you do not have to think about it as well: may I get in touch briefly next Tuesday if I have not heard anything by then?',
    variationen: [['With a question', 'Gladly. Is there anything you are still missing for the decision?']],
    story: ['nein', 'The conversation is over for them. Just clarify the next step.'],
    hinweis: 'Enter the day you named and really call.',
    aehnlich: ['I need to think about it', 'Call me back later'],
  }),
  einwand('We are still comparing offers', 'We are still looking at other vendors.', ['still comparing', 'other vendors', 'several offers', 'collecting quotes', 'still in selection'], 'Decision', 'Competition', {
    ziel: 'The customer decides thoroughly, which is good for everyone. You help them get clear on their own criteria.',
    argumente: [
      ['Praise thoroughness', 'Someone who compares is more likely to stay later.'],
      ['Their criteria', 'They name what matters themselves. They then measure everyone against it.'],
    ],
    antwort: 'That is exactly right, a decision like this should be compared. Which three points will be decisive for you in the end?',
    variationen: [['With a time frame', 'By when would you like to have decided? Then I will get in touch at the right time.']],
    story: ['kann', 'A customer who also compared, and what tipped the decision for them in the end.'],
    hinweis: 'Note their criteria and address exactly those in the quote.',
    aehnlich: ['Others are cheaper', 'Send me a quote'],
  }),
];

const geschichteText = (wann, grund) => (wann === 'nein' ? STORY_NEIN(grund) : STORY(wann, grund));

module.exports = {
  phasen,
  kundentypen,
  produkt,
  leitprinzipien: playbook.leitprinzipien,
  archetypen: playbook.archetypen,
  kapitel: playbook.kapitel,
  fragenText: playbook.fragenText,
  quizText: playbook.quizText,
  begriffeText,
  vokabelnText: require('../vokabeln').startText('Startup-Vokabeln', 'The most important startup terms, explained in plain words. The list of terms follows the startup glossary by munich-startup.de. Under “Practice” → “Vocabulary” you learn them like flashcards. You can change or add terms here; each “Gebiet:” line puts a term into a deck.', require('./vokabelliste')),
  methoden: require('./methoden'),
  netzwerk: require('./netzwerk'),
  einwaende,
  geschichteText,
};
