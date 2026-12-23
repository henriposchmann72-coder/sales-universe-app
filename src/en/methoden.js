// English version of src/methoden.js: SPICED, MEDDIC and BANT.

const liste = (l) => l.map((x) => '- ' + x).join('\n');
const schritte = (l) => l.map((x, i) => `${i + 1}. ${x}`).join('\n');

const kapitel = [
  {
    titel: 'SPICED: discovery in five steps',
    kurz: 'Situation, Pain, Impact, Critical Event, Decision: the structure by Winning by Design for really understanding the customer.',
    text: `## What SPICED is for
SPICED gives your discovery a common thread. In order, you understand where the customer stands, what bothers them, what it costs them, why it matters now and how they decide. The method was developed by Winning by Design.

## The five parts
${schritte([
  '**Situation:** What does it look like today? Process, team, tools. “How does this work for you today, from first contact to closing?”',
  '**Pain:** What does not work? “Which part of that gets on your nerves the most?”',
  '**Impact:** What does it mean in numbers and for them personally? “What does that mean in time, revenue or lost customers?”',
  '**Critical Event:** Is there a date by which something has to change, with real consequences if it passes? “What happens if this is not solved by the end of the year?”',
  '**Decision:** How is the decision made, by whom, by which criteria? “How do you decide on something like this, and who is involved?”',
])}

## A critical event is not a wish date
“We would like to have it by summer” is a wish. A critical event has consequences: a contract expires, a trade fair starts, a new team begins, a target has to be met. Without a critical event there is no urgency, and deals fall asleep. Never invent one, ask for it.

## How to use it
${liste(['Work through the parts in order, but stay in the conversation, not in a form.', 'Write down the customer’s words, not your translation.', 'Impact and critical event are the parts beginners skip most often. They are exactly what turns interest into a decision.', 'In the small window you find the questions under **Questions → SPICED**.'])}`,
  },
  {
    titel: 'MEDDIC: is the deal really winnable?',
    kurz: 'Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion: six points to check a deal honestly.',
    text: `## What MEDDIC is for
MEDDIC answers one question: do we know enough to win this deal? The method is especially helpful when several people decide together. If a letter is missing, you know what to ask next.

## The six letters
${schritte([
  '**Metrics:** The measurable benefit, in the customer’s numbers. “How would you notice in numbers that it paid off?”',
  '**Economic Buyer:** The person who really releases the money. Often not the person you talk to. “Who signs off an investment like this in the end?”',
  '**Decision Criteria:** What the customer measures the solutions against. “What does a solution absolutely have to do to be an option for you?”',
  '**Decision Process:** How and by when the decision is made, step by step. “Which steps do you go through until the decision, and by when?”',
  '**Identify Pain:** The problem that really hurts. “Which problem do you mainly want to solve with this?”',
  '**Champion:** Someone at the customer with influence who actively pushes for the solution internally. “Who would benefit most and drive the topic internally?”',
])}

## A champion is not just a friendly contact
A friendly contact answers your emails. A champion has influence, wants the change and stands up for it when you are not in the room. Test it: would they take you to the economic buyer? Would they tell you if the deal is about to tip?

## The extension MEDDPICC
Some teams add two points: **Paper Process** (contract, procurement, legal) and **Competition** (against whom or what you are up against, including “we do nothing”).

## How to use it
${liste(['MEDDIC is a checklist for you, not a questionnaire for the customer.', 'Metrics always come from the customer. Never insert your own numbers.', 'If the economic buyer or the champion is missing, the deal is not safe yet, no matter how well the conversation went.', 'In the small window you find the questions under **Questions → MEDDIC**.'])}`,
  },
  {
    titel: 'BANT and which method when',
    kurz: 'Budget, Authority, Need, Timeline: the quick filter, and a comparison of BANT, SPICED and MEDDIC.',
    text: `## What BANT is
BANT is the oldest of the three methods and comes from IBM. Four points quickly show whether a lead is worth it:

${schritte([
  '**Budget:** Can and will the customer invest? “Have you already set aside a financial frame for solving this problem?”',
  '**Authority:** Who decides? “Who is involved in a decision like this at your company?”',
  '**Need:** Is there a real need? “What should change with a new solution?”',
  '**Timeline:** By when should something happen? “By when would you like to have this solved?”',
])}

## The order in the conversation
Even though the acronym starts with budget: ask about the need first. Whoever asks about budget in the first sentence sounds like an interrogation and gets a defensive answer. Only once the customer has described their problem are budget, decision maker and timing natural questions.

## Which method when
| | Good for | Strength | Weakness |
|---|---|---|---|
| **BANT** | First conversation, quick filter | Simple, fast | Only scratches the surface |
| **SPICED** | Discovery with every customer | Understands problem, cost and urgency | Takes time and good listening |
| **MEDDIC** | Larger deals with several decision makers | Shows whether the deal is really winnable | Too heavy for small, fast deals |

All three fit your playbook: diagnosis before presentation, fit before the close. They overlap with the nine checkpoints of qualification and with the decision chain. Use the method your team uses, and use the others as a reminder of what you do not know yet.

## How to use it
${liste(['BANT at the back of your mind in the first conversation, SPICED for discovery, MEDDIC before a quote to a larger customer.', 'No method replaces listening. They only show you which question is still missing.', 'In the small window you find the questions under **Questions → BANT**.'])}`,
  },
];

const fragen = [
  ['SPICED', ['Situation – How does this work for you today, from first contact to closing?', 'Pain – Which part of that gets on your nerves the most?', 'Impact – What does that mean in time, revenue or lost customers?', 'Critical Event – Is there a date by which something has to change? What happens if it passes?', 'Decision – How do you decide on something like this, and who is involved?']],
  ['MEDDIC', ['Metrics – How would you notice in numbers that it paid off?', 'Economic Buyer – Who signs off an investment like this in the end?', 'Decision Criteria – What does a solution absolutely have to do to be an option?', 'Decision Process – Which steps do you go through until the decision, and by when?', 'Identify Pain – Which problem do you mainly want to solve with this?', 'Champion – Who would benefit most and drive the topic internally?']],
  ['BANT', ['Need – What should change with a new solution?', 'Budget – Have you already set aside a financial frame for this?', 'Authority – Who is involved in a decision like this?', 'Timeline – By when would you like to have this solved?']],
];

// For the training under "Practice": every framework with its parts.
const BEDEUTUNG = {
  SPICED: ['What it looks like today: process, team, tools.', 'What does not work and bothers the customer.', 'What the problem means in numbers and for them personally.', 'A date with real consequences by which something has to change.', 'How, by whom and by which criteria the decision is made.'],
  MEDDIC: ['The measurable benefit, in the customer’s numbers.', 'The person who really releases the money.', 'What the customer measures the solutions against.', 'How and by when the decision is made.', 'The problem that really hurts.', 'Someone with influence who pushes for the solution internally.'],
  // same order as the questions above: Need, Budget, Authority, Timeline
  BANT: ['Whether there is a real need.', 'Whether the customer can and will invest.', 'Who decides or has a say.', 'By when something should happen.'],
};
const KURZ = { SPICED: 'Discovery in five steps', MEDDIC: 'Is the deal really winnable?', BANT: 'The quick filter' };

const rahmen = fragen.map(([name, liste]) => {
  const teile = liste.map((zeile, i) => {
    const [teil, frage] = zeile.split(' – ');
    return { name: teil, kuerzel: teil[0], bedeutung: BEDEUTUNG[name][i], frage };
  });
  if (name === 'BANT') teile.sort((a, b) => 'BANT'.indexOf(a.kuerzel) - 'BANT'.indexOf(b.kuerzel));
  return { name, kurz: KURZ[name], teile };
});

const vorlagen = {
  buchstabe: 'What does the {k} in {f} stand for?',
  buchstabeStelle: 'What does letter {n} in {f}, the {k}, stand for?',
  frage: 'Which part of {f} does this question to the customer belong to?',
  bedeutung: 'What does {t} mean in {f}?',
  reihe: 'What comes after {t} in {f}?',
  einwand: 'The customer says: “{z}” Which answer fits best?',
  typ: 'Which customer type says something like this: “{s}”?',
  typErklaerung: 'The question in their head: “{q}”',
};

const quiz = [
  ['What does the C in SPICED stand for?', ['Critical Event: a date with real consequences by which something has to change', 'Champion', 'Closing', 'Customer Fit'], 'Situation, Pain, Impact, Critical Event, Decision. Without a critical event there is no urgency.'],
  ['What distinguishes a critical event from a wish date?', ['Real consequences follow if it passes', 'It is in the calendar', 'You suggested it', 'It falls in the current quarter'], 'An expiring contract or a team start is a critical event. “By summer would be nice” is a wish.'],
  ['In which order does SPICED build up discovery?', ['Situation, Pain, Impact, Critical Event, Decision', 'Pain, Situation, Decision, Impact, Critical Event', 'Decision first, then the others', 'Impact, Pain, Situation, Decision, Critical Event'], 'First understand where the customer stands, then what bothers them, what it costs, why now and how they decide.'],
  ['What belongs to impact in SPICED?', ['What the problem costs in time, money or customers', 'How good your solution is', 'Which features the customer needs', 'Who decides'], 'Impact turns a problem into a business problem, with the customer’s numbers.'],
  ['Who is the economic buyer in MEDDIC?', ['The person who really releases the money', 'Your first contact', 'The future user', 'Procurement'], 'Often it is not the person you are talking to. Ask about it early.'],
  ['What makes a real champion?', ['They have influence and actively push for the solution internally', 'They answer quickly and are friendly', 'They booked the demo', 'They like the product'], 'A champion works for you when you are not in the room. A friendly contact does not necessarily.'],
  ['Where do the metrics in MEDDIC come from?', ['From the customer, in their numbers', 'From industry studies', 'From your success stories', 'You estimate them generously'], 'Only the customer’s numbers convince them, and only they are honest.'],
  ['What is the difference between decision criteria and decision process?', ['Criteria say what the decision is based on, the process how and by when', 'There is none', 'The salesperson sets the criteria', 'The process only concerns procurement'], 'You ask about both separately. Whoever only knows one is surprised at the last step.'],
  ['You are missing the economic buyer and the champion. What does that mean?', ['The deal is not safe yet, ask specifically', 'The deal is lost', 'You can still count firmly on the close', 'You should lower the price'], 'MEDDIC shows you what you do not know yet. That is exactly what you ask next.'],
  ['What do the two additional letters in MEDDPICC stand for?', ['Paper Process and Competition', 'Price and Closing', 'Pain and Champion', 'Pipeline and Customer'], 'The path through contract and procurement, and the question of whom or what you are up against.'],
  ['What does BANT stand for?', ['Budget, Authority, Need, Timeline', 'Budget, Agenda, Needs, Trust', 'Buyer, Approval, Negotiation, Terms', 'Benefit, Action, Need, Time'], 'BANT is the quick filter for whether a lead is worth it.'],
  ['What do you start the conversation with, even though BANT begins with budget?', ['With the need', 'With the budget', 'With the timeline', 'With the price'], 'Whoever asks about budget first sounds like an interrogation and gets a defensive answer.'],
  ['Which method fits a larger deal with several decision makers best?', ['MEDDIC', 'BANT', 'None, only gut feeling helps there', 'Always the shortest one'], 'MEDDIC shows whether economic buyer, champion and decision path are really known.'],
  ['What is the weakness of BANT?', ['It only scratches the surface', 'It is too complicated', 'It needs software', 'It only applies to large companies'], 'Good as a first filter, but real understanding needs SPICED or the discovery questions.'],
];

const begriffe = [
  ['BANT', 'Budget, Authority, Need, Timeline. A quick filter for whether a lead has budget, a decision maker, a need and a timeline.'],
  ['SPICED', 'Situation, Pain, Impact, Critical Event, Decision. A structure for discovery, developed by Winning by Design.'],
  ['MEDDIC', 'Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion. A checklist for whether a deal is really winnable.'],
  ['Economic buyer', 'The person who really releases the budget. Often not the person you talk to.'],
  ['Champion', 'Someone at the customer with influence who actively pushes for your solution internally.'],
  ['Critical event', 'An event with a date by which something has to change, with real consequences if it passes.'],
  ['Decision criteria', 'The criteria by which the customer compares the solutions and decides.'],
];

module.exports = { kapitel, fragen, quiz, begriffe, rahmen, vorlagen };
