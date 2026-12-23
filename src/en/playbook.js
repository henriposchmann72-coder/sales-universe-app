// English version of the sales playbook (src/playbook.js): chapters, guiding
// principles, discovery questions, customer types and the quiz.

const psychologie = require('./psychologie');
const methoden = require('./methoden');
const netzwerk = require('./netzwerk');

const liste = (l) => l.map((x) => '- ' + x).join('\n');
const schritte = (l) => l.map((x, i) => `${i + 1}. ${x}`).join('\n');

const kapitel = [
  {
    titel: 'The foundation',
    kurz: 'What sales really is and what you hold on to in every conversation.',
    text: `## What sales is about
Sales does not mean talking people into something. Sales means helping people make a good decision.

The question is not “How do I get as many deals as possible?”. The question is: “How do I find the right customers, understand their situation, check honestly whether our solution fits, guide them to a well-founded decision and then make sure they succeed?”

The customer is at the centre. Not the product, not the salesperson, not the deal.

## The seven principles
${liste(['**Diagnosis before presentation**', '**Questions before answers**', '**Customer before product**', '**Value before price**', '**Fit before the close**', '**Clarity before pressure**', '**Customer success before short-term revenue**'])}

## Three levels
${liste(['A good salesperson sells.', 'A very good salesperson qualifies.', 'An outstanding salesperson makes sure that the right customer buys, succeeds and gladly recommends you.'])}

## The customer is the hero
After a good conversation the customer does not think “The salesperson convinced me”. They think: “Now I understand my situation much better and know what makes sense for me.” That is the difference between pressure and advice.

The customer is the hero of the story, you are the guide. They have a goal, a problem and obstacles. You help them understand the obstacles and, if your solution really fits, overcome them.

## Your thought before every conversation
“I do not know yet whether I want to win this customer.” Not: “I have to win this customer.”

You find out: Is the problem real? Is it important? Does the customer want to solve it? Is now the right time? Can we help? Does the customer fit us? Does our solution fit them? If yes, lead them. If no, say no.`,
  },
  {
    titel: 'The funnel is a filter',
    kurz: 'Not winning everyone, but the right one: customer profile and the two kinds of fit.',
    text: `## What the funnel is for
A sales funnel is not a system for turning every person into a customer. It is a system for finding out quickly:

${schritte(['Is this lead relevant?', 'Do they have a real problem?', 'Do they want to solve that problem?', 'Is it relevant now?', 'Can we solve the problem?', 'Does our solution fit?', 'Does the customer fit us?', 'Can and will they invest?', 'Does working together make sense?', 'Do they have a realistic chance of succeeding with us?'])}

If the answer to important points is no, you stop selling. The goal is the highest rate of **fitting** customers, not the highest close rate at any price.

## The customer profile (ICP)
Before you sell, you need to know to whom. The customer profile has three parts:

${liste(['**Must be met:** real problem, wants to solve it, urgency, meets the prerequisites, has the resources, realistic expectations, willing to work together.', '**Nice to have:** industry, company size, growth, team, technology, location, experience, previous solutions.', '**Exclusion criteria:** no real need, no realistic benefit, unrealistic expectations, no budget, expects services outside the offer, no willingness to implement.'])}

A customer can have money and still be a bad customer. Not all revenue is good revenue.

## Two kinds of fit
${liste(['**Customer fit:** Does the customer fit us?', '**Solution fit:** Does our solution fit the customer?'])}

A customer can fit you perfectly and still not need your solution right now. Then you say so honestly: “Quite honestly: I do not think we are the best solution for you at the moment.” That costs revenue in the short term and builds trust in the long term.

## A no is valuable
A bad yes is often worse than a good no. A wrong customer costs time, money, capacity, energy, reputation, support and margin.`,
  },
  {
    titel: 'The four customer types',
    kurz: 'Red, yellow, green, blue: how people decide and how you talk to them.',
    text: `## What the types are for
People communicate and decide differently. The four types help you adjust pace and tone. They are not boxes, many people are mixed types. They serve to make you easier to understand, not to manipulate anyone.

## The question in the customer’s head
${liste(['**Red, the driver:** “What is in it for me?”', '**Yellow, the visionary:** “What is possible?”', '**Green, the relationship builder:** “Can I trust you?”', '**Blue, the analyst:** “Is this really right?”'])}

Find out which question the customer has in their head right now. Then answer it.

## Each type in brief
${liste(['**Red** wants results, speed and control. Speak briefly, directly and focused on results.', '**Yellow** wants possibilities and enthusiasm. Speak vividly, with images and examples.', '**Green** wants safety and trust. Speak calmly, patiently and without pressure.', '**Blue** wants logic and proof. Speak precisely, in a structured way and with facts.'])}

The details for each type are under **Customer types**. In the small window you pick the type during the conversation and get the matching hints immediately.`,
  },
  {
    titel: 'The sales journey',
    kurz: 'The path of a good conversation from preparation to referral.',
    text: `## The twenty stations
${schritte(['Preparation', 'Opening', 'Rapport', 'Agenda', 'Discovery', 'Problem', 'Impact', 'Urgency', 'Target picture', 'Qualification', 'Summary', 'Solution fit', 'Presentation', 'Questions and objections', 'Decision', 'Next step', 'Handover', 'Customer success', 'Follow-up', 'Referral'])}

## Preparation
Before the conversation you know:

${liste(['Who is the customer, what does the company do, what role does the person have?', 'Which problems might exist, and why could our offer be relevant?', 'Which information is still missing?', 'What would be a good outcome of the conversation?', 'What would be clear exclusion criteria?'])}

The mistake: “I have to present my product perfectly.” Better: “I have to understand whether this customer has a problem we can sensibly solve.”

## Opening
You do not need ten minutes of small talk, but you do need a human connection. A good opening sets the frame, advice instead of pressure:

“Thanks for taking the time. Today I would first like to understand where you currently stand, what you want to achieve and where the biggest challenges are. If at the end I believe we can genuinely help, I will gladly show you how. If I believe we are not a fit, I will tell you just as openly. Does that work for you?”

## The master formula
${schritte(['**Attract:** reach the right people', '**Qualify:** does the customer fit in principle?', '**Discover:** what is the current situation?', '**Diagnose:** what is the real problem?', '**Impact:** what does the problem cost?', '**Desire:** what does the customer want instead?', '**Urgency:** why now?', '**Fit:** does our solution fit?', '**Value:** why is the change worth it?', '**Present:** how exactly do we solve this problem?', '**Handle:** which questions or risks are open?', '**Decide:** is the customer ready?', '**Close:** what is the next concrete step?', '**Onboard:** how do we start cleanly?', '**Deliver:** what was promised?', '**Success:** has the customer reached their goal?', '**Expand:** what is the next sensible step?', '**Refer:** would the customer recommend us?'])}`,
  },
  {
    titel: 'Discovery: understand before you present',
    kurz: 'The question structure, the five levels of need and how you make value visible.',
    text: `## Three levels of questions
${liste(['A beginner asks: “What do you need?”', 'A good salesperson asks: “What is happening right now?”', 'An outstanding salesperson asks: “What is happening right now, why is it happening, what does it mean and what should happen instead?”'])}

## The structure
${schritte(['**Current situation:** “How do you handle this at the moment?” “What already works well?”', '**Problem:** “Where do you currently hit limits?” “What is the biggest challenge right now?”', '**Cause:** “Why do you think that happens?” “What have you tried so far?”', '**Impact:** “What does it mean for your team, your revenue, your growth?” “How much time does it cost you?”', '**Personal impact:** “What does it mean for you personally?”', '**Urgency:** “Why is it relevant right now?” “What happens if you do not change this for the next six months?”'])}

You will find all questions in the small window under **Questions**.

## Do not invent the problem, discover it
You must not talk the customer into a problem. You find out whether one exists.

The customer says: “We get too few leads.” Not immediately: “That probably costs you €100,000.” Instead: “What does ‘too few’ mean concretely?” They: “We need 30 a month but only get 12.” You: “What does that gap mean for you?” They: “We do not reach our revenue targets.” Now a symptom has become a real business problem.

## The five levels of need
${schritte(['**Symptom:** “Too few leads.”', '**Cause:** “Too few qualified conversations.”', '**Operational impact:** “Sales has too little pipeline.”', '**Financial impact:** “Revenue growth is behind plan.”', '**Personal impact:** “The managing director has to prospect personally and cannot lead.”'])}

Only on the fifth level do you understand the real need.

## The golden rule of conversation
Ask, listen, go deeper, mirror, summarise, next question. Not: ask, customer answers, salesperson just waits to talk again.

When the customer says something interesting, you do not move on, you go deeper. They: “That costs us an incredible amount of time.” You: “What exactly costs the most time there?” They: “The manual processing.” You: “Roughly how much time?” They: “20 hours a week.” You: “What would it mean for you to get those 20 hours back?” This is where value is created.

## The 70/30 rule
The customer talks more than you. If you talk 80 percent of the time during discovery, something is going wrong. You are there to understand, not to give a lecture.`,
  },
  {
    titel: 'Target picture and storyselling',
    kurz: 'The customer describes the future they want, and you tell examples the right way.',
    text: `## Pain alone is not enough
The customer needs an attractive target picture. Questions for it:

${liste(['“Suppose we talk again in six months and the problem is solved. What would be different then?”', '“What would be the ideal result?”', '“How would you concretely notice that the solution works?”', '“What could you do then that is not possible today?”'])}

The customer describes the future they want. That is storyselling.

## What storyselling is
Not: “I tell a great story about our company.” Instead: the customer recognises themselves in a story of change.

${schritte(['Today', 'Problem', 'Consequence', 'Wish', 'Target picture', 'Path', 'Solution'])}

The customer is the hero, you are the guide.

## Using examples the right way
Not: “We helped customer XY and achieved 300% growth.” Better: “Let me briefly tell you about a company that started from a similar situation.” Then:

${schritte(['Starting point', 'Problem', 'Decision', 'Change', 'Result'])}

After that you hand the story back: “Which part of that would be relevant for your situation?”

Only tell real examples. No invented customers, no invented numbers.`,
  },
  {
    titel: 'Qualification',
    kurz: 'Nine points you check in every conversation, plus budget and decision path.',
    text: `## The nine checkpoints
${schritte(['**Problem:** Is there a real problem?', '**Wish:** Does the customer want to solve it?', '**Urgency:** Is it relevant now?', '**Solution fit:** Can we help?', '**Customer fit:** Is the customer suitable for us?', '**Budget:** Can and will they invest?', '**Decision maker:** Can the person decide or influence the decision?', '**Timing:** When should something happen?', '**Implementation:** Can the customer actually implement the solution?'])}

Go through these points in your head after every conversation. If one is missing, that is your question for next time.

## Budget
Not aggressively: “What is your budget?” Better:

${liste(['“Have you already set aside a financial frame for solving this problem?”', '“If we find that the solution makes economic sense: what would an investment decision normally look like at your company?”'])}

The goal is not to find out the highest price. The goal is to know whether a real possibility to buy exists.

## The decision path
${liste(['“How are decisions like this normally made at your company?”', '“Who is involved in the decision?”', '“Which criteria matter for the decision?”', '“What would need to be clarified internally?”'])}

That way you avoid: “I thought you were deciding.” “No, my managing director has to do that.” This information belongs early in the conversation.`,
  },
  {
    titel: 'From summary to solution',
    kurz: 'Summarise, bridge cleanly, show only what is relevant and sell value instead of price.',
    text: `## Summarise first
Before you show anything: “May I briefly summarise to check I understood you correctly?”

“Right now you have X. That leads to Y. Z is especially problematic. Your goal would be A. And B and C would matter to you along the way. Did I get that right?”

If the customer says yes, you are aligned.

## The bridge
Not: “Then let me show you our product now.” Better: “Based on what you described, I see three areas where we would need to start. If you like, I will now show you how we solve exactly these three points.”

The customer has supplied the outline themselves.

## Only show what is relevant
Never show everything. For every feature the chain applies:

${schritte(['**Feature:** “Automated lead scoring.”', '**What it does:** “The system scores incoming leads automatically.”', '**Benefit:** “Your team has to handle fewer unqualified enquiries.”', '**Effect on the business:** “Your sales team focuses on the conversations with a high chance of closing.”'])}

Not: “We have X, Y and Z.” Instead: “You told me that X matters to you. That is exactly what we built Y for.” The customer should always understand why you are telling them something.

## Value instead of price
Price: “€10,000.” Value: “If that enables €50,000 of additional contribution margin for you, the calculation looks different.”

No invented ROI numbers. Only use numbers you can work through together with the customer.

## Questions about the economics
${liste(['“What is a new customer worth to you financially?”', '“How much revenue does an average customer bring?”', '“How many additional customers would be needed for the investment to pay off?”', '“What does the problem cost you at the moment?”', '“How many hours does it tie up?”'])}`,
  },
  {
    titel: 'Objections',
    kurz: 'The objection formula in seven steps and the three most common cases.',
    text: `## Objection handling starts earlier
It does not start with the objection, but in discovery. The better you understand problem, goal, impact, priority, decision path and risk, the fewer objections come up later.

## The objection formula
${schritte(['**Listen**', '**Do not defend**', '**Acknowledge**', '**Clarify:** ask what exactly is meant', '**Find the cause**', '**Answer**', '**Check:** is the point settled with that?'])}

## “That is too expensive”
You: “I understand. When you say too expensive: compared with which alternative?” Customer: “With what we spend on it so far.” You: “So what matters for you is whether the additional investment brings enough added value. If we find together that the benefit justifies the investment economically: would the price still be an obstacle in principle?”

Now you know whether price is really the problem.

## “I need to think about it”
Do not try to close immediately. Ask: “Of course. Which points would you still like to think about?” Or: “What is still missing for you to make a well-founded decision?”

## “Send me some information”
Not simply: “Sure, will do.” Instead: “Gladly. So I do not send you anything unnecessary: which information would be most relevant for your decision?” And then: “Once you have that information and it answers your questions: what would the next step look like?”

You will find all objections with answers in the **Sales tree**, and you can train them under **Practice**.`,
  },
  {
    titel: 'Closing, next step, follow-up',
    kurz: 'Leading to a decision without pressure, and never hanging up without a concrete next step.',
    text: `## What closing is
Closing does not mean “How do I force someone into a yes?”. Closing means: is the customer ready and able to make a decision?

When problem, goal and value are clear, the solution fits, there is trust, the objections are settled and a decision is possible, you simply ask:

“I think we now have a good picture of what you need and how we can support you. Would the next step for you be that we start X together?”

Simple, direct, without manipulation.

## The next step
Every conversation ends with a clear next step. Not: “We will be in touch.” Instead: “Then let us do this: you send us X by Wednesday, we prepare Y, and on Thursday at 2 pm we go through the next steps together.”

A sales process without a next step loses its momentum.

## Follow-up
A follow-up delivers added value. Not: “I just wanted to check in.” Better: “As discussed, I have summarised the three points for you. In my view X is especially relevant, because …”

Follow-up is progress, not a nuisance.`,
  },
  {
    titel: 'After the close',
    kurz: 'Handover, customer success, onboarding, expansion and referrals.',
    text: `## After sales starts before the close
Never sell something that delivery cannot keep. You need to know: what is delivered, when, by whom, under which conditions? What does the customer have to do? What can go wrong? What was promised?

After buying, the customer must never think: “That is not how it was sold to me.”

## The perfect handover
${schritte(['Welcome the customer', 'Confirm the scope', 'Record the goals', 'Introduce the contacts', 'Explain the timeline', 'Clarify responsibilities', 'Agree on communication channels', 'Define success criteria', 'Agree on the first concrete steps'])}

The customer should think: “I know exactly what happens now.”

## Customer success
Customer success means: the customer reaches the result they bought for. Not “We delivered our service”, but “The customer has reached the state they wanted”.

Good onboarding lowers uncertainty, cancellations, misunderstandings and support effort. It raises trust, usage, results and loyalty.

## The journey after the purchase
${liste(['**Day 0:** purchase', '**Day 1:** welcome and handover', '**Day 7:** first check-in', '**Day 30:** first success review', '**Day 60:** progress conversation', '**Day 90:** business review'])}

The central question: “Is the customer getting the value they bought for?”

## Expanding and referrals
Expanding does not mean “What else can we sell?”, but “What does the customer need next to keep reaching their goal?”: “You have now achieved X. The next bottleneck is Y. Shall we look at how we solve that as well?”

The best moment for a referral is not right after the purchase, but after a visible success: “You have just achieved X and said you are very happy with it. Do you know someone who faces a similar challenge?” Value first, then the referral.

## Sales and customer care belong together
Sales knows why the customer bought. Customer care knows whether they got what they wanted. That knowledge has to flow back into sales.`,
  },
  {
    titel: 'Metrics',
    kurz: 'What you measure, and why a high close rate alone says nothing.',
    text: `## Metrics in sales
${liste(['Leads, contact rate, conversation rate', 'Show rate, qualification rate, quote rate', 'Close rate, time to close, average deal size', 'Revenue and margin'])}

## Metrics in customer success
${liste(['Activation and time to first value', 'Customer success rate', 'Retention and churn', 'Expansion revenue', 'Referral rate and satisfaction'])}

## Never look at the close rate alone
Salesperson A: 100 conversations, 40 customers, 20 of them cancel quickly. Salesperson B: 100 conversations, 20 customers, 18 of them stay long term. Salesperson B can be the better one economically.

Quality in selling beats the pure close rate.

## The quality chain
${schritte(['**Lead quality:** Are the right people in the funnel?', '**Qualification:** Are the right customers recognised?', '**Advice:** Is the advice sound?', '**Close:** Do fitting customers buy?', '**Delivery:** Is the promise kept?', '**Customer success:** Does the customer reach their goal?', '**Loyalty:** Does the customer stay?', '**Referral:** Do they recommend you?'])}`,
  },
  {
    titel: 'Attitude and ethics',
    kurz: 'What you never do, who the best salesperson is, and the mantra to remember.',
    text: `## You never do this
${liste(['artificial scarcity', 'invented numbers', 'false promises', 'manipulation', 'hidden costs', 'deliberate confusion', 'psychological tricks against the customer'])}

## You always do this
${liste(['clarity and honesty', 'transparency', 'good questions', 'real advice', 'clear expectations', 'taking responsibility'])}

The question is not “How do I get the customer to say yes?”. The question is: “How do I help them find out whether yes or no is the right decision?”

## The best salesperson is not the best talker
They listen, observe, ask, think, diagnose, qualify, explain, lead and accompany. They do not try to appear especially clever. They try to give the customer clarity.

## The mantra
${liste(['I do not sell the product and I do not sell features.', 'I do not push anyone and I do not manipulate anyone.', 'I understand first, I diagnose and I qualify.', 'I find the real need and make the consequences visible.', 'I help the customer describe the future they want.', 'I check whether our solution is suited to it, and I explain only what is relevant.', 'I answer open questions and take away uncertainty.', 'I lead to the decision and say no when we are not a fit.', 'The sale does not end with the signature. That is when our responsibility begins.'])}

Success creates satisfaction. Satisfaction creates trust. Trust creates loyalty. Loyalty creates growth. Success creates referrals, and referrals create new customers.

## The one formula
Right customer + real problem + clear goal + urgency + solution fit + customer fit + trust + clear value + good decision guidance + strong after sales = many deals and long-term customer value.

Not getting as many people as possible to buy. Recognising the right ones, enabling them to make a good decision, and making them so successful that they stay voluntarily and bring others along.`,
  },
];

const leitprinzipien = `# Guiding principles

## The seven principles
${liste(['Diagnosis before presentation', 'Questions before answers', 'Customer before product', 'Value before price', 'Fit before the close', 'Clarity before pressure', 'Customer success before short-term revenue'])}

## The customer is the hero
In every conversation there is a main character, and it is not you. The customer has a goal and an obstacle. You are the guide who hands them the tool.

- Talk about their goal, not about your product.
- Acknowledge what they have already achieved before you suggest anything.
- Say “with this you can …” instead of “our system can …”.
- They decide. You help them find out whether yes or no is right.

## The objection formula
${schritte(['Listen', 'Do not defend', 'Acknowledge', 'Clarify', 'Find the cause', 'Answer', 'Check'])}

## When a story helps
Every objection in the tree is marked:

- **Must** – the objection comes from fear, doubt or a bad experience.
- **Can** – a short story makes the answer stronger.
- **No** – the customer wants a fact, an appointment or to be left alone.

A good story: starting point, problem, decision, change, result. Afterwards: “Which part of that would be relevant for your situation?” Real examples only.

## You never do this
Artificial scarcity, invented numbers, false promises, manipulation, hidden costs.

More on this in the playbook.
`;

const fragen = [
  ['Current situation', ['How do you handle this at the moment?', 'What does the process look like today?', 'Who is responsible for it?', 'What already works well about it?']],
  ['Problem', ['Where do you currently hit limits?', 'What does not work the way you would like it to?', 'What is the biggest challenge right now?']],
  ['Cause', ['Why do you think that happens?', 'What have you tried so far?', 'Why has that not worked the way you wanted so far?']],
  ['Impact', ['What does it mean for your team?', 'What does it mean for you financially?', 'How much time does it cost you?', 'What does it mean for your growth?']],
  ['Personal', ['What does it mean for you personally?', 'What is it currently keeping you from?', 'What would be different for you if the problem were solved?']],
  ['Urgency', ['Why is it relevant right now?', 'What happens if you do not change this for the next six months?', 'By when would you like to have this solved?']],
  ['Target picture', ['Suppose we talk again in six months and the problem is solved: what would be different then?', 'What would be the ideal solution for you?', 'How would you notice that it works?', 'What would have to happen for you to say: that was worth it?']],
  ['Decision', ['Who is involved in the decision?', 'What does your decision process look like?', 'Have you already set aside a financial frame for this?', 'What matters most to you in a vendor?']],
  ['Wrap-up', ['May I briefly summarise to check I understood you correctly?', 'Which questions are still open for you?', 'What is currently still holding you back from a decision?', 'What would be the most sensible next step?']],
];

// SPICED, MEDDIC und BANT als eigene Themen hinter der Discovery
fragen.push(...methoden.fragen);

const fragenText = ['# Questions for the conversation', '', 'The questions from the playbook, ordered by the flow of discovery. One question per line.', 'In the small window you tick off under “Questions” what you have asked.', '', ...fragen.flatMap(([bereich, l]) => ['## ' + bereich, ...l.map((f) => '- ' + f), ''])].join('\n');

// The section keys stay German in the note, because the app looks them up by
// name. The interface shows them translated.
function typ(name, farbe, kurz, frage, will, saetze, sprechen, betonen, vermeiden, satz, schritt) {
  return {
    name,
    farbe,
    kurz,
    frage,
    abschnitte: {
      'Das will er': liste(will),
      'Typische Sätze': liste(saetze.map((s) => `“${s}”`)),
      'So sprichst du mit ihm': liste(sprechen),
      'Das betonst du': liste(betonen),
      'Das vermeidest du': liste(vermeiden),
      'Das kannst du sagen': satz,
      'So kommst du zum nächsten Schritt': schritt,
    },
  };
}

const archetypen = [
  typ(
    'Red – The Driver', 'rot', 'Fast, direct, wants results', 'What is in it for me?',
    ['Results', 'Speed', 'Control', 'Efficiency', 'Status and competitive advantage'],
    ['What is in it for me?', 'How fast can this be done?', 'What does it cost?', 'What is the result?'],
    ['Short and direct', 'Clear and focused on results', 'The result first, details only on request'],
    ['Result', 'Economics', 'Speed', 'Control', 'Options to choose from'],
    ['Unnecessary small talk', 'Long product stories', 'Unnecessary details'],
    '“In short: with this, no quote is left lying around any more. Would you rather test with two colleagues first or start with the whole team right away?”',
    'Ask directly and offer two clear options. They like to decide themselves, and immediately.'
  ),
  typ(
    'Yellow – The Visionary', 'gelb', 'Open, enthusiastic, thinks in possibilities', 'What is possible?',
    ['Possibilities', 'Innovation', 'Enthusiasm', 'Recognition', 'Growth and outward impact'],
    ['What would be possible?', 'Tell me more.', 'What could we make of this?'],
    ['Lively and positive', 'With images and stories', 'Paint the future'],
    ['Future', 'Possibilities', 'Innovation', 'Stories and examples'],
    ['Too many tables', 'Unnecessary technical details', 'Rigid processes'],
    '“Imagine your team sees at a glance every morning who they should call today. What would you do with the time you gain?”',
    'Enthusiasm is not a commitment yet. Agree on a fixed appointment and summarise everything briefly in writing.'
  ),
  typ(
    'Green – The Relationship Builder', 'gruen', 'Calm, cautious, needs trust', 'Can I trust you?',
    ['Safety', 'Trust', 'Harmony', 'Stability', 'Support and predictability'],
    ['How does implementation work?', 'Who supports us?', 'What happens if something does not work?', 'Do we have to decide right away?'],
    ['Calm and patient', 'Trusting and understanding', 'Explain step by step what will happen'],
    ['Safety', 'The process', 'Support', 'References and examples', 'Long-term collaboration'],
    ['Pressure', 'Artificial scarcity', 'Aggressive closing techniques'],
    '“We will do this at your pace. Just two colleagues at first, and I will accompany you through the first weeks. What would be a good first step for your team?”',
    'Suggest small steps and give them time. They say yes when they feel safe.'
  ),
  typ(
    'Blue – The Analyst', 'blau', 'Precise, factual, wants evidence', 'Is this really right?',
    ['Logic', 'Accuracy', 'Quality', 'Proof and data', 'Certainty through facts'],
    ['How exactly does that work?', 'Which data supports that?', 'What does the process look like?', 'What are the exact criteria?'],
    ['Precise and structured', 'Logical and fact-based', 'Say honestly what you do not know'],
    ['Numbers and data', 'Processes and specifications', 'Examples with evidence', 'Economics', 'Risks'],
    ['Advertising language', 'Exaggerations', 'Vague statements'],
    '“I do not know that for certain right now. I do not want to give you a wrong number. I will clarify it and get back to you.”',
    'Collect open questions, answer them in writing and agree on an appointment after their review.'
  ),
];

// The first answer is always the correct one; they are shuffled when shown.
const quiz = [
  ['What is the goal of sales?', ['Helping people make a good decision', 'Closing as many deals as possible', 'Refuting every objection', 'Presenting the product perfectly'], 'Sales does not mean persuading. You help the customer make the decision that is right for them.'],
  ['What comes first?', ['Diagnosis', 'Presentation', 'Naming the price', 'Trying to close'], 'Diagnosis before presentation: understand first, then show.'],
  ['Who is the hero of the story?', ['The customer', 'The salesperson', 'The product', 'The company'], 'The customer is the hero, you are the guide.'],
  ['What is a sales funnel for?', ['Finding out quickly whether customer and solution fit together', 'Turning every lead into a customer', 'Putting the customer under time pressure', 'Generating as many appointments as possible'], 'The funnel is a filter. The goal is the highest rate of fitting customers.'],
  ['A customer has budget but unrealistic expectations. What applies?', ['Not all revenue is good revenue', 'The main thing is that they can pay', 'Expectations sort themselves out after the purchase', 'Budget is the most important criterion'], 'Unrealistic expectations are an exclusion criterion. A wrong customer costs time, money and reputation.'],
  ['What is the difference between customer fit and solution fit?', ['Does the customer fit us, and does our solution fit them', 'Customer satisfaction and product quality', 'Price and performance', 'Sales and customer care'], 'Both are checked separately. A customer can fit you and still not need your solution right now.'],
  ['You realise your solution does not fit. What do you do?', ['Say so honestly', 'Sell anyway, maybe it will work out', 'Lower the price', 'Postpone the conversation'], '“Quite honestly: I do not think we are the best solution for you at the moment.” That builds trust in the long term.'],
  ['Which question does the red type, the driver, have in mind?', ['What is in it for me?', 'What is possible?', 'Can I trust you?', 'Is this really right?'], 'Red wants results, speed and control.'],
  ['How do you talk to the green type, the relationship builder?', ['Calmly, patiently, without pressure', 'Short and direct', 'With lots of numbers and tables', 'With big pictures of the future'], 'Green needs safety and trust. Pressure and artificial scarcity destroy both.'],
  ['The blue type asks for a number you do not know for certain. What do you say?', ['That you do not know for certain and will follow up', 'An approximate number that sounds good', 'That the detail does not matter', 'That they can trust you'], 'With the analyst, an honest gap creates more trust than an invented answer.'],
  ['What are the four customer types for?', ['Adjusting your own communication', 'Putting customers into fixed boxes', 'Exploiting the customer’s weaknesses', 'Forcing the close'], 'Many people are mixed types. The types help you to be easier to understand, not to manipulate.'],
  ['The customer says: “We get too few leads.” What do you ask?', ['“What does too few mean concretely?”', '“That surely costs you a lot of revenue, right?”', '“Would you like to see our solution?”', '“How big is your budget?”'], 'Do not invent the problem, discover it. Clarify first, then ask about the impact.'],
  ['Which is the deepest level of need?', ['The personal impact', 'The symptom', 'The cause', 'The financial impact'], 'Symptom, cause, operational, financial and personal impact. Only at the very bottom do you understand the real need.'],
  ['The customer says something interesting. What do you do?', ['Go deeper and follow up', 'Move to the next question on the list', 'Show the matching feature immediately', 'Agree and keep talking'], 'The golden rule of conversation: ask, listen, go deeper, mirror, summarise, next question.'],
  ['Who talks more during discovery?', ['The customer', 'The salesperson', 'Both equally', 'Whoever knows more'], 'As a rule of thumb the customer talks about 70 percent. You are there to understand.'],
  ['What is storyselling?', ['The customer recognises themselves in a story of change', 'Telling a great story about your own company', 'Listing success figures of other customers', 'Convincing the customer with emotions'], 'Today, problem, consequence, wish, target picture, path, solution. The customer is the hero.'],
  ['How do you end a customer example?', ['“Which part of that would be relevant for your situation?”', '“We can achieve that for you too.”', '“That is why you should start now.”', '“Impressive, is it not?”'], 'The story is always brought back to the customer.'],
  ['How do you ask about budget?', ['“Have you already set aside a financial frame for this?”', '“What is your budget?”', '“What is the most you can spend?”', 'Not at all, that sorts itself out at the end'], 'The goal is not the highest price, but to know whether a real possibility to buy exists.'],
  ['When do you clarify who is involved in the decision?', ['As early as possible', 'After the quote', 'Shortly before the close', 'Only if the customer hesitates'], 'Otherwise you hear at the end: “My managing director has to decide that.”'],
  ['What do you do before you show the solution?', ['Summarise and get it confirmed', 'Name the price', 'List all features', 'Ask about budget'], '“May I briefly summarise to check I understood you correctly?” Only with their yes are you aligned.'],
  ['How much of your offer do you show?', ['Only what is relevant for this customer', 'Everything, so they see the full scope', 'The newest features', 'Whatever impresses most'], 'For every feature: feature, what it does, benefit, effect on the business. And always with reference to what they said.'],
  ['Which ROI numbers may you name?', ['Only those you can work through together with the customer', 'Averages that sound good', 'The best figures of other customers', 'Estimated numbers, if you call them an estimate'], 'No invented numbers. Calculate with the customer’s numbers.'],
  ['What is the second step of the objection formula after listening?', ['Do not defend', 'Answer immediately', 'Explain the price', 'Bring a counter-argument'], 'Listen, do not defend, acknowledge, clarify, find the cause, answer, check.'],
  ['The customer says: “That is too expensive.” Your first reaction?', ['“Compared with which alternative?”', '“We are worth every cent.”', '“I can offer you a discount.”', '“Others are happy to pay that.”'], 'Clarify first. That way you find out whether price is really the problem.'],
  ['The customer says: “I need to think about it.” What do you ask?', ['“What is still missing for a well-founded decision?”', '“What is keeping you from signing now?”', '“The offer is only valid until Friday.”', '“Shall I call next week?”'], 'Do not try to close immediately. Find out whether information is really still missing.'],
  ['The customer says: “Send me some information.” What do you do?', ['Ask which information matters for their decision', 'Send everything right away', 'Say that an appointment would be better', 'End the conversation'], 'And afterwards: “If this information answers your questions, what would the next step look like?”'],
  ['What does closing mean?', ['Checking whether the customer is ready and able to decide', 'Getting the customer to a yes', 'Sending the contract as fast as possible', 'Arguing away the last objections'], 'When problem, goal, value and fit are clear, you ask simply and directly for the next step.'],
  ['How does a good conversation end?', ['With a concrete next step and a date', 'With “We will be in touch”', 'With sending information', 'With a discount offer'], 'A sales process without a next step loses its momentum.'],
  ['What makes a good follow-up?', ['It delivers added value and moves the process forward', '“I just wanted to check in”', 'It reminds them of the deadline', 'It repeats the offer'], 'Follow-up is progress, not a nuisance.'],
  ['When does after sales begin?', ['Before the close', 'With the signature', 'At onboarding', 'After the first invoice'], 'Never sell something that delivery cannot keep.'],
  ['What does customer success mean?', ['The customer reaches the result they bought for', 'We delivered our service', 'The customer does not complain', 'The customer renews'], 'What counts is the state the customer wanted, not the service delivered.'],
  ['When do you ask for a referral?', ['After a visible success of the customer', 'Right after the purchase', 'In the first conversation', 'When revenue is short'], 'Value first, then the referral.'],
  ['Salesperson A: 40 of 100 buy, 20 cancel quickly. Salesperson B: 20 of 100 buy, 18 stay. Who is better?', ['B can be the better one economically', 'A, because of the higher close rate', 'Both the same', 'That cannot be said'], 'Quality in selling beats the pure close rate.'],
  ['Which of these is allowed?', ['Saying honestly what the solution cannot do', 'Artificial scarcity', 'Polished numbers', 'Naming costs only later'], 'Clarity, honesty and transparency. No tricks against the customer.'],
  ['With which thought do you go into the conversation?', ['“I do not know yet whether I want to win this customer.”', '“I have to win this customer.”', '“I will show them everything we can do.”', '“I must not make a mistake.”'], 'Your job is to find out whether it fits. If yes, lead them. If no, say no.'],
  ['A bad yes or a good no?', ['A good no is often better', 'Any yes is better than a no', 'A no is always a failure', 'It makes no difference'], 'A wrong customer costs time, money, capacity, energy, reputation, support and margin.'],
];

kapitel.push(psychologie.kapitel, ...methoden.kapitel, ...netzwerk.kapitel);
quiz.push(...psychologie.quiz, ...methoden.quiz, ...netzwerk.quiz);

const quizText = [
  '# Quiz',
  '',
  'Questions about the playbook for the “Practice” area. This is how a question is built:',
  'Heading = question, [x] = correct answer, [ ] = wrong answers, > = explanation.',
  '',
  ...quiz.flatMap(([frage, antworten, erklaerung]) => ['## ' + frage, ...antworten.map((a, i) => `- [${i === 0 ? 'x' : ' '}] ${a}`), '> ' + erklaerung, '']),
].join('\n');

module.exports = { kapitel, leitprinzipien, fragen, fragenText, archetypen, quiz, quizText };
