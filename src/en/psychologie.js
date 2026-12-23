// English version of src/psychologie.js: sales psychology used the way the
// playbook demands. It makes the decision clear and easy for the fitting
// customer. It never replaces fit and never serves to move someone against
// their interest.

const liste = (l) => l.map((x) => '- ' + x).join('\n');
const schritte = (l) => l.map((x, i) => `${i + 1}. ${x}`).join('\n');

const kapitel = {
  titel: 'Sales psychology: why people say yes',
  kurz: 'The decision chain and ten levers that make the yes easy for the fitting customer.',
  text: `## The goal
A customer does not buy because you talk well. They buy when it is clear to them: my problem is real, it costs me something, the solution fits, it is worth more than it costs, and the risk is small. When these points hold, a yes is the logical consequence. Then it would be illogical for them to do nothing.

Your job is that they **say these points themselves**. What a person says themselves, they believe. What you tell them, they check.

## The decision chain
${schritte([
  '**Problem:** They have named their problem themselves.',
  '**Cost:** They know what it costs them, in their numbers.',
  '**Goal:** They have described how it should be.',
  '**Fit:** They say themselves that the solution fits.',
  '**Value:** The value is greater than the price for them.',
  '**Risk:** The risk is small enough for them.',
  '**Step:** There is an easy next step.',
])}

In the small window you tick off this chain under **Value**. If a link is missing, you do not push, you ask. If the chain breaks because it really does not fit, an honest no is the right answer.

## Ten levers, used honestly
${schritte([
  '**What doing nothing costs.** People want to avoid losses more strongly than they want to achieve gains. Ask: “What happens if you change nothing for the next six months?” The customer names the number, never you.',
  '**Small yeses.** Someone who has agreed several times stays on their line. That is why you summarise and ask: “Did I understand that correctly?”',
  '**Their own words.** Repeat their phrasing. They feel understood, and it is their reasoning, not yours.',
  '**Their picture of the future.** Someone who has already imagined the result does not want to give it up again. Ask: “What would be different then?”',
  '**Real examples.** People orient themselves by similar people. Tell them about a customer in a comparable situation and hand it back: “Which part of that would be relevant for you?”',
  '**The comparison.** A price only works in comparison. Put it next to the cost of the problem, not next to zero.',
  '**Take out the risk.** Small start, test, clear support. The smaller the risk, the easier the yes.',
  '**Give first.** Someone who has already gained clarity in the conversation trusts more readily. Help them, even if they do not buy.',
  '**Honesty as a strength.** Admit a weakness and people believe the strengths. Say openly what the solution cannot do.',
  '**Make the choice simple.** Too many options paralyse. Offer two paths at most and one concrete next step with a date.',
])}

## Why people hesitate
${liste([
  '**Habit:** The familiar feels safe, even if it costs money. Make the cost of the familiar visible.',
  '**Fear of the mistake:** A wrong purchase weighs heavier than a missed opportunity. Take out risk.',
  '**Pressure creates counter-pressure:** Someone who feels pushed says no in order to stay free. Leave them the choice.',
  '**Lack of clarity:** A confused customer does not buy. Show less, but the right thing.',
  '**Responsibility:** Someone who has to answer to others needs arguments to pass on. Equip them.',
])}

## The value calculation
Calculate with the customer’s numbers:

${schritte(['“What is a new customer worth to you?”', '“How many do you lose per month because nobody follows up?”', 'That gives you what the problem costs per month.', 'Next to it stands what the solution costs per month.', '“At how many additional customers would it have paid off for you?”'])}

In the small window the **Value** tab does this calculation for you. Never name a number that does not come from the customer.

## Where the line is
Psychology makes a good decision easier. It must never bring about a bad one. Artificial scarcity, invented numbers, false promises and pressure remain forbidden. The test: would you openly explain to the customer what you are doing right now and why? If yes, it is advice. If no, it is manipulation.`,
};

// What is psychologically behind an objection and which lever helps.
const DAHINTER = {
  'Not interested': 'A protective reflex: someone called out of the blue fends it off in order to stay free. Pressure makes it stronger. What helps: leave them the choice and ask a question about their day-to-day.',
  'No time': 'They are protecting their time, and the topic has no urgency for them yet. What helps: respect their time and give them two slots to choose from.',
  'Send me some information': 'A polite way out so they do not have to say no. What helps: get a small yes by having them say what would matter to them.',
  'We already have a CRM': 'They have committed themselves and do not want to question their decision. What helps: acknowledge their choice and let them say themselves what they still wish for.',
  'We work with Excel': 'Habit: what you built yourself feels safe, and they do not see the hidden costs. What helps: let them discover the costs themselves, for example around holidays or lost quotes.',
  'We do not need AI': 'The unknown triggers mistrust, and they fear losing control. What helps: move away from the buzzword to a concrete task where they stay in control.',
  'Too expensive': 'The price stands alone for them, without a comparison. Usually the value is not clear yet, rather than the price being too high. What helps: clarify the comparison and put the price next to the cost of the problem, with their numbers.',
  'No budget': 'Budget follows urgency. Money is found for what matters, not for what is nice. What helps: clarify what doing nothing costs and offer a small start.',
  'Switching is too much effort': 'The fear of loss (chaos, time) weighs heavier than the possible gain. What helps: make the worry concrete and take out the risk with small steps.',
  'My team will not adopt it': 'A bad experience shapes people more than any argument. What helps: take the experience seriously, give a real counter-example and involve the sceptics early.',
  'Data protection and AI': 'They carry responsibility and want to cover themselves. What helps: verifiable facts, in writing. Honesty about gaps builds more trust here than any assurance.',
  'I need to check internally': 'They have to answer to others and do not want to own a mistake alone. What helps: get their own opinion and give them arguments to pass on.',
  'I need to think about it': 'Fear of the wrong decision. One link of the decision chain is still missing. What helps: find out which one instead of pushing for the close.',
  'Call me back later': 'Putting it off feels safer than deciding. What helps: clarify what changes by then, and what waiting until then costs.',
  'Where did you get my number': 'They feel their privacy has been violated and are checking whether they can trust you. What helps: immediate honesty and the offer to remove them.',
  'We get calls like this all the time': 'They have put you in the “salesperson” box. What helps: agree with them and set yourself apart with a question instead of an offer.',
  'I am not the right person': 'They do not want to take on the responsibility. What helps: win them as a helper by asking for a name instead of trying to convince them.',
  'Everything is running fine': 'Satisfaction with the status quo, and nobody likes to admit weaknesses. What helps: acknowledge their success and ask about what still gets on their nerves.',
  'We are too small for that': 'They do not see themselves as the target group. What helps: a real example of an equally small business, nothing else.',
  'We have had bad experiences': 'Someone who has lost once avoids the risk twice as hard. What helps: listen until they have told everything, and then take out exactly those risks.',
  'We are building it ourselves': 'What you made yourself is worth more to you than what you buy. What helps: acknowledge the achievement and ask about the ongoing effort.',
  'Our industry is different': 'Everyone considers their situation special. What helps: have them explain what is special, and give an example from a similar situation if there is one.',
  'Others are cheaper': 'They have a comparison price in mind and are checking whether you are worth yours. What helps: clarify with them what they are really comparing instead of defending the price.',
  'Is there a discount': 'Usually a buying signal: they want the feeling of having negotiated well. What helps: first get the fit confirmed, then talk about scope instead of a reduction.',
  'I want to test it first': 'They want to check the risk themselves. That is the strongest path, because they convince themselves. What helps: a test with a clear goal and a date.',
  'The contract term is too long': 'Fear of being stuck if it does not fit. What helps: ask about the concrete worry and cover exactly that risk.',
  'That is too complicated': 'Too much choice and too many details paralyse. A confused customer does not buy. What helps: shrink it to the one thing they really need.',
  'Will you still be around in a year': 'They do not want to become dependent on someone they do not know. What helps: facts and a way out, for example that they can take their data with them at any time.',
  'A feature is missing': 'They have a fixed picture of the solution in their head. What helps: ask about the purpose behind it and say honestly what is possible and what is not.',
  'We have just introduced something else': 'They stand by their fresh decision and will defend it. What helps: respect it and come back later.',
  'Send me a quote': 'They want control and something to show. What helps: tailor the quote to them and agree on an appointment to go through it.',
  'I will get back to you': 'They want to set the pace and not commit. What helps: leave them the pace and take the reminding off them.',
  'We are still comparing offers': 'They want to safeguard the decision, also in front of others. What helps: help them name their own criteria.',
};

// Additional phrasings for the objections where a link of the decision chain
// (cost, value, risk) came up short.
const FOLGE = {
  'Too expensive': [['Price next to the problem', 'If you put the price next to what you are losing in enquiries today: how do you see the ratio?']],
  'No budget': [['What doing nothing costs', 'What does it cost you if the topic is left for another year?']],
  'We work with Excel': [['Discover the cost', 'Roughly how many enquiries slip through per month because nobody follows up in time?']],
  'Switching is too much effort': [['Once versus every month', 'If you put the one-off effort next to what is left undone every month today: how do you see the ratio?']],
  'I need to think about it': [
    ['Check the chain', 'Just so I understand you correctly: does the solution fit in principle and it is about one specific point, or are you unsure overall?'],
    ['Risk', 'What would have to be assured for you to feel comfortable with the decision?'],
  ],
  'Call me back later': [['What waiting costs', 'What happens in the meantime to the enquiries that are left undone today?']],
  'Everything is running fine': [['Picture of the future', 'If you could make one thing even easier: which would it be, and what would it bring you?']],
  'The contract term is too long': [['Take out the risk', 'What would have to be settled for the term to no longer be a risk for you?']],
};

const quiz = [
  ['Why should the customer say the important points themselves?', ['What they say themselves, they believe', 'So you have to talk less', 'So the conversation goes faster', 'Because it is more polite'], 'What you say, they check. What they say themselves is their own reasoning.'],
  ['When is a yes the logical consequence for the customer?', ['When problem, cost, goal, fit, value, risk and next step are clear to them', 'When they name no more objections', 'When the price is low enough', 'When you have asked often enough'], 'That is the decision chain. If a link is missing, you ask instead of pushing.'],
  ['The customer hesitates. What is usually the reason?', ['A link of the decision chain is still missing', 'They want a discount', 'They are not interested', 'You were not convincing enough'], 'Find out which link is missing. Usually it is the cost of the problem or the risk.'],
  ['Where does the number for what the problem costs come from?', ['From the customer', 'From your experience', 'From an industry average', 'You estimate generously'], 'Only their own number convinces them. And only it is honest.'],
  ['How do you make a price understandable?', ['You put it next to the cost of the problem', 'You name it as late as possible', 'You name a higher price first', 'You offer a reduction right away'], 'A price only works in comparison. The honest comparison is the cost of doing nothing.'],
  ['The customer feels pushed. What happens?', ['They say no in order to stay free', 'They decide faster', 'They trust you more', 'Nothing'], 'Pressure creates counter-pressure. Leave them the choice.'],
  ['What makes you more credible?', ['Saying openly what the solution cannot do', 'Having an immediate answer to every question', 'Listing as many advantages as possible', 'Criticising the competition'], 'Admit a weakness and people believe the strengths.'],
  ['How do you recognise manipulation?', ['You would not openly explain to the customer what you are doing', 'You ask many questions', 'You name the price', 'You tell a customer example'], 'The test: could you say openly what you are doing and why? Then it is advice.'],
  ['How many options do you offer at the end?', ['Two at most and one concrete next step', 'As many as possible', 'None, they should suggest something', 'All packages one after another'], 'Too much choice paralyses. Make the choice simple.'],
  ['The chain breaks because the solution does not fit. What do you do?', ['Say no honestly', 'Lower the price', 'Show more features', 'Call again later and try once more'], 'Psychology makes a good decision easier. It must never bring about a bad one.'],
];

module.exports = { kapitel, DAHINTER, FOLGE, quiz };
