/* The career toolkit: texts with gaps that the learner fills in. `{name}` marks a gap. Nothing is written by a computer; the wording is fixed. */
export interface Tool { id: string; group: string; title: string; use: string; fields: { id: string; label: string; hint: string; long?: true }[]; text: string; tips: string[] }
const f = (id: string, label: string, hint: string, long?: true) => ({ id, label, hint, ...(long && { long }) })

export const TOOLS: Tool[] = [
  { id: 'cover', group: 'Applying for a job', title: 'Cover letter', use: 'Send it with your CV. Keep it to one page.',
    fields: [f('job', 'Job title', 'Marketing assistant'), f('company', 'Company', 'Bright Foods'), f('person', 'Who you write to', 'Ms Rao'), f('now', 'What you are now', 'a final-year business student'), f('proof', 'Your best result, starting with a verb in the past', 'ran a campaign that brought 400 new customers in two months', true), f('why', 'Why this company, starting with a verb in -ing', 'using local suppliers, which matters to me', true), f('name', 'Your name', 'Asha Kumar')],
    text: 'Dear {person},\n\nI am writing to apply for the position of {job} at {company}. I am {now}, and I believe I could make a real contribution to your team.\n\nMost recently, I {proof}. That experience taught me to plan carefully, work to a deadline and learn from the numbers.\n\nI am particularly interested in {company} because you are known for {why}.\n\nI would welcome the chance to discuss how I could help. Thank you for your time.\n\nYours sincerely,\n{name}',
    tips: ['Use the person\'s name. If you cannot find it, write Dear Hiring Manager and end with Yours faithfully.', 'One strong result beats a list of adjectives.', 'Read it aloud once before you send it.'] },
  { id: 'profile', group: 'Applying for a job', title: 'CV profile', use: 'Three lines at the top of your CV.',
    fields: [f('role', 'Your role or field', 'Data analyst'), f('years', 'Experience', 'two years of experience in retail'), f('strength', 'What you are good at', 'turning messy data into clear reports'), f('win', 'A result, starting with a verb in the past', 'cut reporting time by 30%'), f('goal', 'What you want next', 'a role where I can work closely with customers')],
    text: '{role} with {years}, skilled at {strength}. Recently {win}. Now looking for {goal}.',
    tips: ['Leave out I and my in this part of a CV.', 'Change it a little for every job. Use words from the advert.'] },
  { id: 'bullet', group: 'Applying for a job', title: 'CV achievement line', use: 'Turn a duty into a result.',
    fields: [f('verb', 'A strong verb in the past', 'Reduced'), f('what', 'What you worked on', 'waiting times at the front desk'), f('how', 'How, starting with by and -ing', 'by introducing online booking'), f('result', 'The result, with a number', 'from 20 minutes to 5')],
    text: '{verb} {what} {result} {how}.',
    tips: ['Good first verbs: built, led, reduced, increased, organized, trained, designed, solved.', 'No number? Say how often, how many people, or how long.'] },
  { id: 'network', group: 'Applying for a job', title: 'Message to someone you don\'t know', use: 'A short message on LinkedIn or by email.',
    fields: [f('person', 'Their name', 'Daniel'), f('link', 'What you noticed about them', 'your talk about packaging design'), f('you', 'Who you are', 'a design student in Pune'), f('ask', 'One small question', 'how you moved from print to product design')],
    text: 'Hi {person}, I really enjoyed {link}. I\'m {you}, and I\'d love to know {ask}. If you have ten minutes for a short call, I\'d be grateful, but a line or two here would also help. Thank you!',
    tips: ['Ask for advice, not for a job.', 'Make it easy to say yes: a small question and a short time.'] },
  { id: 'star', group: 'Interviews', title: 'A story for the interview', use: 'Answer "Tell me about a time when..." with situation, task, action and result.',
    fields: [f('situation', 'Situation: where and when', 'Last summer, two people left our team in the same week', true), f('task', 'Task: what you had to do', 'keep the shop open with half the staff', true), f('action', 'Action: what you did, starting with a verb in the past', 'made a new timetable and asked a nearby branch for help', true), f('result', 'Result: what happened', 'we did not close for a single day, and sales went up by 8%', true), f('lesson', 'What you learned', 'to ask for help early')],
    text: '{situation}. My task was to {task}.\n\nI {action}.\n\nAs a result, {result}. What I took from it was {lesson}.',
    tips: ['Say I, not we, for the part you did yourself.', 'Aim for 60 to 90 seconds. Try it in the speaking studio.', 'Prepare three stories. They will fit most questions.'] },
  { id: 'intro', group: 'Interviews', title: 'Tell me about yourself', use: 'The first question in most interviews.',
    fields: [f('now', 'What you do now', 'a customer support agent at a travel company'), f('past', 'What led you there, starting with a verb in the past', 'studied tourism and worked at a hotel desk'), f('win', 'Something you are proud of, starting with a verb in the past', 'wrote the guide that new staff use'), f('next', 'Why this job', 'I want to train other people, and this role is built around that')],
    text: 'At the moment I\'m {now}. Before that, I {past}. One thing I\'m proud of is that I {win}. I applied for this job because {next}.',
    tips: ['Present, past, future: that order is easy to follow.', 'Leave out your family, age and hobbies unless they ask.'] },
  { id: 'thanks', group: 'Interviews', title: 'Thank-you email', use: 'Send it within a day of the interview.',
    fields: [f('person', 'Their name', 'Ms Rao'), f('job', 'Job title', 'Marketing assistant'), f('topic', 'Something you talked about', 'your plans for the new website'), f('add', 'One thing you want to add', 'I have built two small websites with the tool you mentioned', true), f('name', 'Your name', 'Asha Kumar')],
    text: 'Subject: Thank you: {job} interview\n\nDear {person},\n\nThank you for meeting me today to talk about the {job} position. I especially enjoyed hearing about {topic}.\n\nI also wanted to mention that {add}.\n\nPlease let me know if you need anything else from me. I look forward to hearing from you.\n\nKind regards,\n{name}',
    tips: ['Mention one real detail from the conversation.', 'Keep it under 120 words.'] },
  { id: 'follow', group: 'Emails at work', title: 'A polite reminder', use: 'When nobody has answered.',
    fields: [f('person', 'Their name', 'Tom'), f('topic', 'What it is about', 'the budget for the spring event'), f('date', 'When you wrote', 'last Tuesday'), f('need', 'What you need', 'your approval'), f('by', 'By when, and why', 'by Friday, so that I can book the room'), f('name', 'Your name', 'Asha')],
    text: 'Subject: Reminder: {topic}\n\nHi {person},\n\nI just wanted to follow up on my email from {date} about {topic}. Could you let me have {need} {by}?\n\nIf it would help, I\'m happy to go through it on a quick call.\n\nMany thanks,\n{name}',
    tips: ['Repeat the main point, so nobody has to search for the old email.', 'Give a reason for the date. It gets faster answers than the word urgent.'] },
  { id: 'late', group: 'Emails at work', title: 'Bad news about a deadline', use: 'Tell people early, and bring a plan.',
    fields: [f('person', 'Their name', 'Ms Chen'), f('what', 'What will be late', 'the final report'), f('new', 'The new date', 'Wednesday 14 May'), f('why', 'The reason, in a few words', 'we found an error in the sales figures'), f('plan', 'What you are doing, starting with a verb in -ing', 'checking the figures again with the finance team', true), f('now', 'What they can have now', 'the first two chapters'), f('name', 'Your name', 'Asha Kumar')],
    text: 'Subject: New date for {what}\n\nDear {person},\n\nI\'m sorry to tell you that {what} will be ready on {new}, later than we planned. The reason is that {why}.\n\nWe are {plan}. In the meantime, I can send you {now} today if that would be useful.\n\nI apologize for the inconvenience, and I will write again the day before with an update.\n\nKind regards,\n{name}',
    tips: ['Say the new date in the first sentence.', 'One apology is enough.'] },
  { id: 'reply', group: 'Emails at work', title: 'Answer to a complaint', use: 'Calm, short and with a clear next step.',
    fields: [f('person', 'Their name', 'Mr Silva'), f('problem', 'What went wrong', 'your order arrived with two broken plates'), f('cause', 'The cause, if you know it', 'the box was not packed properly'), f('fix', 'What you will do, starting with a verb', 'send two new plates by express delivery'), f('when', 'When', 'tomorrow'), f('name', 'Your name', 'Asha Kumar')],
    text: 'Dear {person},\n\nThank you for letting us know. I\'m sorry that {problem}. I understand how annoying that must be.\n\nWe have looked into it, and {cause}. We will {fix} {when}, at no cost to you.\n\nIf anything is still not right, please reply to me directly and I will take care of it.\n\nKind regards,\n{name}',
    tips: ['Never begin with an excuse.', 'Promise only what you can really do.'] },
  { id: 'meet', group: 'Meetings', title: 'Meeting invitation', use: 'So that people arrive prepared.',
    fields: [f('topic', 'Topic', 'the summer timetable'), f('goal', 'What must be decided, starting with a verb', 'agree on who works in August'), f('time', 'Day and time', 'Thursday at 10:00'), f('long', 'How long', '30 minutes'), f('prep', 'What to prepare, starting with a verb', 'send me your holiday dates'), f('name', 'Your name', 'Asha')],
    text: 'Subject: Meeting about {topic}, {time}\n\nHi all,\n\nCould we meet on {time} for {long} to talk about {topic}? By the end, I\'d like us to {goal}.\n\nBefore the meeting, please {prep}.\n\nIf the time doesn\'t suit you, let me know today and I\'ll find another one.\n\nThanks,\n{name}',
    tips: ['If you cannot fill in the decision, you may not need a meeting.'] },
  { id: 'minutes', group: 'Meetings', title: 'Notes after a meeting', use: 'Send them on the same day.',
    fields: [f('topic', 'Topic', 'the summer timetable'), f('decided', 'What was decided', 'two people work each week in August', true), f('who', 'Who does what, and by when', 'Tom will share the draft by Monday', true), f('open', 'What is still open', 'who covers the first weekend'), f('next', 'Next meeting', 'Thursday 12 June'), f('name', 'Your name', 'Asha')],
    text: 'Hi all,\n\nThanks for your time today. Here is a short summary of our meeting about {topic}.\n\nDecided: {decided}.\nNext steps: {who}.\nStill open: {open}.\nNext meeting: {next}.\n\nPlease tell me if I missed anything.\n\nBest,\n{name}',
    tips: ['A task without a name and a date is only a wish.'] },
]
/** The finished text. A gap that is still empty shows its label, so it is easy to find. */
export function fill(t: Tool, v: Record<string, string> = {}): { text: string; gap: boolean }[] {
  return t.text.split(/(\{\w+\})/).filter(Boolean).map((part) => {
    const field = t.fields.find((x) => `{${x.id}}` === part)
    if (!field) return { text: part, gap: false }
    const typed = v[field.id]?.trim().replace(/[.\s]+$/, '')
    return typed ? { text: typed, gap: false } : { text: `[${field.label.split(/[,:]/)[0]}]`, gap: true }
  })
}
