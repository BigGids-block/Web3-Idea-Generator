// The quiz itself. Shared by the page (to show it) and the server (to score it).
//
// Every question: options are written best, partly right, wrong, wrong.
// The page shuffles them, so keep that order here.

export const SKILLS = {
  asking: { name: 'Asking', about: 'Giving AI enough to work with' },
  checking: { name: 'Checking', about: 'Catching what it gets wrong' },
  choosing: { name: 'Choosing', about: 'Knowing what to hand over' },
  protecting: { name: 'Protecting', about: 'Keeping private things private' },
};

export const USES = {
  writing: { name: 'Writing and editing', prompt: 'Here is a draft I wrote. Do not rewrite it. List the three places a reader would get confused or bored, and say why:' },
  learning: { name: 'Learning something new', prompt: 'Teach me one idea I need for my work. Explain it in plain words, then ask me three questions one at a time and correct my answers. The idea is:' },
  planning: { name: 'Planning and organising', prompt: 'Here is everything on my plate this week. Ask me any questions you need, then suggest an order and tell me what I could drop:' },
  research: { name: 'Research and summaries', prompt: 'Summarise the text below in five points. For each point, quote the exact sentence it came from so I can check it:' },
  data: { name: 'Numbers and spreadsheets', prompt: 'I have a spreadsheet with the columns below. Give me a formula for what I need, explain each part, and give me a small example to test it on:' },
  ideas: { name: 'Ideas and feedback', prompt: 'Here is a decision I am leaning towards. Argue against it as strongly as you can, then tell me what would change your mind:' },
};

export const FREQUENCY = { never: 'Hardly ever', weekly: 'A few times a week', daily: 'Most days' };

export const TIPS = {
  asking: {
    fix: ['Give it the four things it can’t guess', 'Before you send your next request, add who it’s for, what it’s for, how long it should be, and one example of what good looks like.'],
    stretch: ['Save your best request', 'Take a request that worked well, swap the specifics for blanks, and keep it somewhere you can reuse it every week.'],
  },
  checking: {
    fix: ['Pick one claim and trace it', 'In your next AI answer, find the claim that would hurt most if it were wrong. Look it up at the original source before you use it.'],
    stretch: ['Write your own checklist', 'Note the three mistakes AI makes most often in your field, and run every important answer past that list.'],
  },
  choosing: {
    fix: ['Sort your week into two lists', 'Write down ten tasks you did this week. Mark the ones where a mistake is easy to spot and cheap to fix. Hand those to AI first.'],
    stretch: ['Hand over a whole step', 'Choose one task you repeat every week and let AI do the first version each time. Keep the final call for yourself.'],
  },
  protecting: {
    fix: ['Swap names before you paste', 'Replace names, numbers and account details with labels like “Person A”. AI rarely needs the real ones to help you.'],
    stretch: ['Look at your settings', 'Open the privacy settings of the AI tool you use most. See whether your chats are kept or used for training, and decide if you’re fine with it.'],
  },
};

const q = (id, skill, ask, options, why) => ({ id, skill, ask, options, why });

const SHARED = [
  q('ask-flat', 'asking', 'You ask AI for a message inviting neighbours to a street clean-up. It comes back stiff and generic. What’s the best next move?', [
    'Say what’s off, and paste a message you’ve written that sounds right',
    'Tell it to make the message sound friendlier and a bit more human',
    'Send the same request again until one of the versions sounds better',
    'Switch to a different AI tool, since this one can’t write naturally',
  ], 'An example shows the tone you mean. “Friendlier” helps a little, but it leaves AI guessing what friendly means to you.'),
  q('ask-big', 'asking', 'You need help with something big, like planning a move to another city. How do you start?', [
    'Share your situation and have it ask you questions before it plans',
    'Ask for a full plan first, then correct whatever doesn’t suit you',
    'Ask for the ten best tips that people give about moving to a city',
    'Keep it short, because extra detail tends to confuse the AI tool',
  ], 'AI doesn’t know what it’s missing unless you invite it to ask. Correcting a full plan works too, but you spend longer undoing guesses.'),
  q('check-source', 'checking', 'AI gives you a striking statistic along with the name of a report. You want to use it. What do you do?', [
    'Find the report yourself and check that the number is really in it',
    'Search the number online and use it if a few websites repeat it',
    'Ask the AI if it’s sure, and use the number if it says that it is',
    'Use it as it is, since it named a specific report as the source',
  ], 'AI can invent a source that sounds real, and it can sound sure while being wrong. Websites copy each other, so the original is what counts.'),
  q('check-summary', 'checking', 'AI summarised a 40-page document for you, and a decision depends on it. How do you check the summary?', [
    'Look up the points your decision rests on in the document itself',
    'Skim the document’s opening and ending to see if they match it',
    'Ask the AI to summarise it again and see if the two versions agree',
    'Read the summary closely and check that everything makes sense',
  ], 'A summary can read perfectly and still leave out the one exception that matters. Only the document can tell you that.'),
  q('choose-first', 'choosing', 'Which of these is the best job to hand to AI first?', [
    'Turning your messy notes into a tidy draft that you’ll then read',
    'Researching a topic you don’t know and sending on what it finds',
    'Deciding which of two people you should trust with your savings',
    'Replying to an upset friend for you while you’re busy elsewhere',
  ], 'You know what your notes meant, so you’d spot a mistake right away. That’s the sweet spot: slow for you, easy for you to check.'),
  q('choose-skill', 'choosing', 'You’re trying to get better at something, and AI can already do it for you. What’s the smartest way to use it?', [
    'Try it yourself first, then ask AI to point out what you missed',
    'Have AI do it, then read through its version to see how it works',
    'Let AI do it every time, since that skill won’t be needed soon',
    'Stay away from AI completely until you’ve mastered it on your own',
  ], 'You learn from the attempt. AI is a patient coach afterwards, but reading a finished answer feels like learning more than it is.'),
  q('protect-paste', 'protecting', 'You want AI’s help replying to a message that contains someone’s full name, address and phone number. What do you do?', [
    'Take out the personal details, then paste in the part you need',
    'Paste it all in, then delete the chat as soon as you’re finished',
    'Paste it all in, and tell the AI to keep the details confidential',
    'Paste it all in, since a chat with an AI is private by default',
  ], 'Once it’s sent, it’s on someone else’s computer. Deleting may not remove it right away, and AI can’t promise secrecy on the company’s behalf.'),
  q('protect-tool', 'protecting', 'A new free AI app asks for access to your email and files. What’s the best first step?', [
    'See who makes it and what it does with data before you connect it',
    'Connect it, then check later which permissions you can switch off',
    'Connect it, as long as it has a high rating and plenty of reviews',
    'Connect it if someone you follow online says that they use it too',
  ], 'Access to email often means access to everything, including password resets. Check first, because switching it off later doesn’t undo what was read.'),
];

const role = (name, short, next, questions) => ({ name, short, next, questions });

export const ROLES = {
  student: role('Student', 'student', ['learning', 'research', 'planning'], [
    q('student-ask', 'asking', 'You don’t understand a topic before an exam. Which request helps most?', [
      '“I get X but not Y. Explain Y, then quiz me one question at a time”',
      '“Explain this topic to me simply, as if I were ten years old”',
      '“Write me complete notes covering everything on this topic”',
      '“Tell me exactly which questions will come up in this exam”',
    ], 'Saying where you’re stuck gets you the right explanation, and being quizzed shows whether it went in.'),
    q('student-check', 'checking', 'AI suggests five papers for your essay. What do you do before citing them?', [
      'Find each one in the library, and read the part you want to cite',
      'Search each title online to make sure that the paper does exist',
      'Ask the AI to put the citations in the right format for your essay',
      'Cite them, but leave out any that have titles that seem unusual',
    ], 'Made-up papers are a common AI mistake. Even a real paper may not say what AI claims it says.'),
    q('student-choose', 'choosing', 'Your essay is due, and your school allows AI for feedback only. What fits?', [
      'Ask which of your arguments is the weakest, then fix it yourself',
      'Ask it to rewrite your weak paragraphs, then edit what it gives you',
      'Have it write the essay, then change enough words to make it yours',
      'Have it write the essay, then run it through an AI detector first',
    ], 'Feedback leaves the thinking and the words yours. Rewriting crosses the line your school drew, even if you edit it afterwards.'),
    q('student-protect', 'protecting', 'Your group project includes interviews with classmates. You want AI to find the themes. What’s right?', [
      'Check they’re fine with it, and take names out before you paste',
      'Take their names out first, then paste the interviews straight in',
      'Paste them in as they are, since it’s only for a school project',
      'Paste them in, but tell the AI that the interviews are private',
    ], 'They spoke to you, not to an AI company. Removing names helps, but people can often be recognised by their stories.'),
  ]),
  teacher: role('Teacher or trainer', 'teacher', ['ideas', 'planning', 'writing'], [
    q('teacher-ask', 'asking', 'You want a lesson plan from AI. Which request gets you closest?', [
      'Give the age, prior knowledge, time, goal, and what flopped before',
      'Give the subject and age group, and ask for something interactive',
      'Ask for the best lesson plan that exists on the subject you teach',
      'Ask for ten different lesson plans, and pick whichever looks best',
    ], 'What your class already knows, and what didn’t work, are the things AI has no way of guessing.'),
    q('teacher-check', 'checking', 'AI writes a 20-question quiz with an answer key. What do you do before using it?', [
      'Work through the questions yourself and compare with the key',
      'Check a handful of answers, and trust the rest if those are right',
      'Ask the AI to double-check its own answer key for any mistakes',
      'Hand it out, and fix the mistakes when learners point them out',
    ], 'Answer keys look authoritative, and one wrong answer teaches the wrong thing. Doing the quiz also shows you which questions are unclear.'),
    q('teacher-choose', 'choosing', 'Which part of marking is the best fit for AI?', [
      'Drafting comments from your own notes, which you then adjust',
      'Suggesting a mark for each essay, which you then look over',
      'Giving the final marks, so that every learner is treated alike',
      'Deciding which learners cheated, based on how the essay reads',
    ], 'Your notes carry the judgement and AI saves the typing. Seeing its mark first can pull yours towards it, and it can’t reliably spot AI writing.'),
    q('teacher-protect', 'protecting', 'You want help supporting a learner who’s struggling. What do you share with AI?', [
      'A general description with nothing that points to that learner',
      'The learner’s first name only, along with their recent results',
      'Their full report, because more context gets you better advice',
      'Their full report, provided you delete the chat when you finish',
    ], 'You can get good advice from “a 12-year-old who reads well but freezes in tests”. A first name with results can still identify them.'),
  ]),
  creator: role('Marketing or content', 'marketer', ['research', 'ideas', 'data'], [
    q('creator-ask', 'asking', 'You want AI to write posts that sound like you. What works best?', [
      'Paste a few of your best posts, and say what makes them yours',
      'Describe your style in three words, such as bold, warm and witty',
      'Ask it to write like a famous creator whose posts you admire',
      'Ask for posts that will go viral, and keep the ones that you like',
    ], 'Your own posts show your rhythm and words. Three adjectives describe thousands of people.'),
    q('creator-check', 'checking', 'AI drafts a product page saying the product is “clinically proven”. What do you do?', [
      'Take it out unless you can see the study that backs up the claim',
      'Soften it to “may help”, so that it’s no longer a firm promise',
      'Keep it, since AI must have picked that up from somewhere real',
      'Keep it, since most products in this category say the same thing',
    ], 'AI borrows phrases that are common in ads, whether or not they’re true for you. Softer wording still needs something behind it.'),
    q('creator-choose', 'choosing', 'You have a campaign to launch. Where does AI help most?', [
      'Making twenty rough angles quickly, so you can choose and shape one',
      'Writing the finished campaign, which you then check for mistakes',
      'Telling you how well the campaign will do before you’ve run it',
      'Writing customer reviews, so the launch page doesn’t look empty',
    ], 'AI is great at quantity and you’re the one with taste. It can’t know your results in advance, and invented reviews are a lie to customers.'),
    q('creator-protect', 'protecting', 'You want AI to find patterns in a customer list. What’s the right way?', [
      'Strip names and contacts, and use a tool your company approves',
      'Strip names and contacts, then use whichever AI tool is handy',
      'Upload the full list, since the customers agreed to marketing',
      'Upload the full list, and ask the AI to ignore the names in it',
    ], 'Agreeing to a newsletter isn’t agreeing to this. Patterns don’t need names, and an approved tool has terms your company has checked.'),
  ]),
  developer: role('Software or tech', 'developer', ['ideas', 'writing', 'learning'], [
    q('developer-ask', 'asking', 'You have a bug and want AI’s help. What do you send?', [
      'The error, the relevant code, what you expected and what you tried',
      'The error message and the file it points to, with “please fix this”',
      'A description of the bug in your own words, without any of the code',
      'The entire project, so that it has everything it could possibly need',
    ], 'What you expected is the part the code can’t show. What you tried stops it from suggesting the same thing.'),
    q('developer-check', 'checking', 'AI writes a function and it passes the tests, which AI also wrote. What now?', [
      'Read the code and add tests for the cases you’re worried about',
      'Read through the code quickly, and merge it if it looks sensible',
      'Merge it, because passing tests are what show that code works',
      'Ask the AI to rate its own code, and merge it if the score is high',
    ], 'If AI misunderstood the task, its tests share the same misunderstanding. Your own cases are the independent check.'),
    q('developer-choose', 'choosing', 'Which task is the best one to hand to AI with light supervision?', [
      'Repetitive changes with good test coverage that are easy to undo',
      'A new feature in a part of the code that nobody on the team knows',
      'Changing how passwords are stored, straight on the live system',
      'Deleting old data from production that looks like it’s not in use',
    ], 'Good tests and easy undo make mistakes cheap. Unfamiliar code is workable, but it needs much closer review.'),
    q('developer-protect', 'protecting', 'You’re about to paste a config file into an AI chat, and it contains an API key. What do you do?', [
      'Replace the key with a placeholder, and paste only what’s needed',
      'Paste it, then replace the key with a new one when you’re done',
      'Paste it, since the key is useless without the rest of the system',
      'Paste it, and add a line telling the AI not to remember the key',
    ], 'Replacing the key afterwards limits the damage, but there’s no reason to expose it. AI doesn’t need the real value to help.'),
  ]),
  office: role('Office or admin', 'office professional', ['data', 'planning', 'writing'], [
    q('office-ask', 'asking', 'You need AI to write an update for your manager. What do you give it?', [
      'Your rough facts, what the manager needs to decide, and the length',
      'Your rough facts, and a request to make it sound professional',
      'The project’s name, and a request for a detailed status update',
      'Nothing extra, just a request for a good template you can fill in',
    ], 'An update exists so someone can act on it. Tell AI what the decision is and it knows what to put first.'),
    q('office-check', 'checking', 'AI gives you a spreadsheet formula, and the total looks about right. What next?', [
      'Test it on a few rows where you can work out the answer by hand',
      'Compare the total with last month’s, and use it if they’re close',
      'Use it, because a wrong formula would have shown an error message',
      'Ask the AI to confirm that the formula it gave you is correct',
    ], 'A wrong formula usually gives a believable number, not an error. A few rows by hand settle it.'),
    q('office-choose', 'choosing', 'Which of these would you hand to AI first?', [
      'Turning meeting notes into a list of actions for you to confirm',
      'Writing the minutes of a meeting that you didn’t attend yourself',
      'Settling a disagreement between two colleagues over a deadline',
      'Approving expense claims, so that you no longer have to see them',
    ], 'You were in the meeting, so you’ll see at once if an action is wrong or missing.'),
    q('office-protect', 'protecting', 'You’d like AI to tidy a document that lists staff salaries. What’s right?', [
      'Check your workplace’s rules, and remove the salaries before you start',
      'Remove the names, keep the salaries, and use your usual AI tool',
      'Use it as it is, since the salaries aren’t the part being changed',
      'Use it as it is, but from your personal account and not your work one',
    ], 'In a small team, a job title and a salary are enough to identify someone. A personal account makes it worse, since your workplace has no control there.'),
  ]),
  health: role('Healthcare', 'healthcare worker', ['learning', 'writing', 'planning'], [
    q('health-ask', 'asking', 'You want a plain-language leaflet about a routine procedure. What do you ask for?', [
      'Paste your approved text, then set the reading level and the length',
      'Ask for a simple leaflet, and list the main points it should cover',
      'Ask it for everything a patient should know about that procedure',
      'Ask for a leaflet like the ones that the best hospitals hand out',
    ], 'Starting from approved text means AI only changes the wording. Otherwise it supplies the medical facts, and all of them need checking.'),
    q('health-check', 'checking', 'AI answers a question about a medicine dose, and it matches what you half remember. What do you do?', [
      'Look it up in your official medicines reference before you act on it',
      'Ask a colleague nearby whether that dose sounds about right to them',
      'Go with it, because your memory and the AI’s answer both agree',
      'Ask the AI for its source, and go with it if the source sounds good',
    ], 'A match with a half memory isn’t a second source. For doses, only the official reference will do.'),
    q('health-choose', 'choosing', 'Which is the best use of AI in a busy week?', [
      'Drafting a rota or a training outline that you’ll go through after',
      'Summarising new research, which you then share with your whole team',
      'Deciding which patient should be seen first when you’re short-staffed',
      'Giving patients their test results, so that they don’t have to wait',
    ], 'A draft rota is slow to make and easy to check. Decisions about patients need a person who’s accountable for them.'),
    q('health-protect', 'protecting', 'You want help wording a referral letter. How do you use a public AI tool?', [
      'Ask for a structure with no patient details, then fill it in yourself',
      'Paste the letter with the patient’s name and date of birth removed',
      'Paste the whole letter, since referral letters are fairly standard',
      'Paste the whole letter, then clear your chat history straight after',
    ], 'A condition, an age and a town can identify someone even with no name. Patient details belong only in tools your workplace has approved.'),
  ]),
  business: role('Business owner or freelancer', 'business owner', ['planning', 'data', 'ideas'], [
    q('business-ask', 'asking', 'You want AI’s advice on raising your prices. Which request is best?', [
      'Share your costs, customers and worry, then ask for the trade-offs',
      'Share what you charge now, and ask what your new price should be',
      'Ask how the most successful companies in the world set their prices',
      'Ask it to confirm that raising your prices now is the right decision',
    ], 'Trade-offs help you decide with what you know. If you ask AI to agree with you, it usually will.'),
    q('business-check', 'checking', 'AI drafts a contract for a new client, and it looks professional. What now?', [
      'Check that it fits the deal, and have a lawyer look if it matters',
      'Read it closely yourself, and change anything you don’t understand',
      'Send it, since the wording is clearly the kind that lawyers use',
      'Send it, and offer to fix problems if the client raises any later',
    ], 'Contract wording can sound right and be wrong for your country or your deal. That tends to show up only when there’s a dispute.'),
    q('business-choose', 'choosing', 'You have five spare hours a week to win back with AI. Where do you begin?', [
      'With a task you repeat weekly, where you’d notice a mistake quickly',
      'With the task you like least, however often it happens to come up',
      'With your most important client, so that the benefit is the biggest',
      'With everything at once, so that you don’t fall behind your rivals',
    ], 'A repeated task pays you back every week, and noticing mistakes early keeps it safe while you learn.'),
    q('business-protect', 'protecting', 'A client sent you their plans under a confidentiality agreement. Can you use AI on them?', [
      'Only if the agreement or the client allows it, so ask them first',
      'Yes, if you use a paid plan that doesn’t train on what you type',
      'Yes, because an AI tool doesn’t count as sharing with a person',
      'Yes, as long as you don’t tell the AI which client they came from',
    ], 'A paid plan may have better terms, but you promised the client, and it’s their call. Most say yes or no quickly.'),
  ]),
  service: role('Sales or customer support', 'customer-facing professional', ['ideas', 'research', 'writing'], [
    q('service-ask', 'asking', 'A customer is angry about a late order. How do you ask AI for a reply?', [
      'Say what happened, what you can offer, and the tone you’d like',
      'Paste the complaint, and ask for a polite and helpful response',
      'Ask it for a standard apology that would work for any complaint',
      'Ask it to write whatever would make the customer stop writing',
    ], 'If AI doesn’t know what you can offer, it’ll either stay vague or promise something you can’t deliver.'),
    q('service-check', 'checking', 'AI drafts a reply that promises a refund within three days. What do you check?', [
      'That your refund policy really says that, before you send the reply',
      'That the tone is right, since the details can be corrected later on',
      'That the spelling and grammar are correct, then send the reply off',
      'Nothing, since three days is a normal amount of time for a refund',
    ], 'AI fills gaps with what’s typical. The customer will hold you to what you sent, not to your policy.'),
    q('service-choose', 'choosing', 'Which part of your day should AI take on first?', [
      'Drafting replies to common questions, which you read before sending',
      'Sending replies to common questions, which you look over each week',
      'Handling the angriest customers, since it never loses its patience',
      'Deciding which customers are worth your time and which ones aren’t',
    ], 'Common questions are quick to check. Reviewing weekly means a wrong answer could go out for days before you see it.'),
    q('service-protect', 'protecting', 'You want AI to prepare you for a call with a customer. What do you share?', [
      'Their type of business and the issue, without names or account data',
      'Their name and company, but not any account or payment details',
      'Their full record, since you’re preparing to help that customer',
      'Their full record, but only if you’ve known them for a long time',
    ], 'The issue is what AI needs to help you prepare. The name adds nothing, so leave it out.'),
  ]),
  other: role('Something else', 'curious person', ['planning', 'learning', 'ideas'], [
    q('other-ask', 'asking', 'You want AI to suggest meals for the week. Which request is best?', [
      'Say who’s eating, your budget, your time, and what you already have',
      'Say how many people are eating, and ask for something healthy',
      'Ask for the best weekly meal plan that experts would recommend',
      'Ask for a hundred meal ideas, so there’s bound to be something good',
    ], 'Your limits are what make a plan usable. Without them you get a nice plan for someone else.'),
    q('other-check', 'checking', 'AI tells you the deadline and the rules for a government form. What do you do?', [
      'Check both on the official website before you rely on either one',
      'Ask someone who filled in the form last year if that sounds right',
      'Go with it, because government rules don’t change all that often',
      'Ask the same question again, and go with it if the answer matches',
    ], 'Rules change, and AI may have learned an old version or another country’s. The same wrong answer can come back twice.'),
    q('other-choose', 'choosing', 'You feel unwell and AI is right there. What’s a good way to use it?', [
      'To list good questions to ask a doctor, and get care if it’s serious',
      'To learn what the symptoms might be, then decide if you need care',
      'To get a diagnosis, so that you don’t have to bother with a doctor',
      'To choose a medicine, as long as you describe your symptoms clearly',
    ], 'AI can help you prepare, but it can’t examine you. Deciding on care from its guess can delay help you need.'),
    q('other-protect', 'protecting', 'You get a call in a relative’s voice, asking for money urgently. What’s the best move?', [
      'Hang up, and call them back on the number you already have for them',
      'Ask a question that only the real person should be able to answer',
      'Stay on the line, and listen closely for anything that sounds robotic',
      'Send a small amount first, in case it turns out to be a real problem',
    ], 'AI can copy a voice well enough to fool family. Calling back on a number you know settles it. A question helps, but the answer may be online.'),
  ]),
};

const ORDER = Object.keys(SKILLS);

/** The 12 questions for a role: three per skill, ending with one from their own work. */
export function quizFor(roleId) {
  const mine = Object.hasOwn(ROLES, roleId) ? ROLES[roleId].questions : null;
  if (!mine) throw new RangeError('Unknown role');
  return ORDER.flatMap((s) => [...SHARED, ...mine].filter((x) => x.skill === s));
}

const POINTS = [1, 0.4, 0, 0];

/** answers[i] is the option picked for question i, counted in the order written above. */
export function score(roleId, answers) {
  const quiz = quizFor(roleId);
  if (!Array.isArray(answers) || answers.length !== quiz.length || !answers.every((a) => Number.isInteger(a) && a >= 0 && a < 4)) {
    throw new RangeError('Bad answers');
  }
  const pct = (list) => Math.round((100 * list.reduce((sum, i) => sum + POINTS[answers[i]], 0)) / list.length);
  const skills = {};
  for (const s of ORDER) skills[s] = pct(quiz.flatMap((x, i) => (x.skill === s ? [i] : [])));
  return { total: pct(quiz.map((_, i) => i)), skills };
}

export function level(total) {
  if (total >= 90) return ['You’re using AI well', 'You brief it clearly, check it, and know when to leave it out. Keep going.'];
  if (total >= 70) return ['You’re on the right track', 'Your habits are solid. A couple of gaps are worth closing.'];
  if (total >= 45) return ['You’ve got a good start', 'Some habits are working for you. Others could trip you up, and they’re easy to change.'];
  return ['You’re just getting going', 'That’s fine. A few small habits make most of the difference, and they’re below.'];
}
