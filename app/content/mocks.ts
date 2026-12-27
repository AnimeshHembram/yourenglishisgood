import type { Mock } from '../core/types'

/**
 * Practice tests. In every question the first option is the right one; the app mixes the order.
 * In a listening part, `a` and `b` are the two speakers.
 */
export const MOCKS: Mock[] = [
  {
    id: 'ielts-1', course: 'ielts', title: 'IELTS practice test 1', about: 'All four parts, about 65 minutes',
    parts: [
      {
        kind: 'listen', minutes: 7, title: 'Volunteering at a city farm', intro: 'A student phones a city farm about volunteering.',
        lines: [
          'a: Good morning, Millbrook City Farm. How can I help?',
          'b: Hi, I saw your poster at the university. I would like to volunteer at weekends.',
          'a: Wonderful. We are full on Saturdays at the moment, I am afraid, but we really need people on Sundays.',
          'b: Sunday is fine. What time would I start?',
          'a: The gates open at nine, but volunteers come at half past eight for a short meeting.',
          'b: Half past eight. All right. And what would I be doing? Looking after the animals?',
          'a: Most people ask for that! New volunteers usually begin in the vegetable garden. After six weeks you can move to the animals if you like.',
          'b: OK. Do I need to bring anything?',
          'a: We give you gloves and tools. Please wear strong boots, though. We do not have any to lend.',
          'b: And is there a cost?',
          'a: Volunteering is free. We used to ask for a deposit of fifteen pounds for the uniform, but we stopped that last year.',
          'b: Great. How do I get there? I do not have a car.',
          'a: Do not take the number twelve bus, because it stops a long way off. The nineteen stops right outside the gate.',
          'b: The nineteen. Perfect. How do I sign up?',
          'a: There is a form on our website. Fill it in by Thursday, and I will phone you on Friday to confirm.',
        ],
        questions: [
          { q: 'Which day will the student volunteer?', options: ['Sunday', 'Saturday', 'Friday', 'Thursday'] },
          { q: 'What time should volunteers arrive?', options: ['8:30', '9:00', '9:30', '8:00'] },
          { q: 'What do new volunteers usually do first?', options: ['Work in the vegetable garden', 'Look after the animals', 'Open the gates', 'Answer the phone'] },
          { q: 'What must the student bring?', options: ['Boots', 'Gloves', 'Tools', 'A uniform'] },
          { q: 'How much does the student have to pay?', options: ['Nothing', 'Fifteen pounds', 'Fifty pounds', 'Nineteen pounds'] },
          { q: 'Which bus should the student take?', options: ['Number 19', 'Number 12', 'Number 15', 'Number 90'] },
        ],
      },
      {
        kind: 'read', minutes: 10, title: 'Forests the size of a tennis court',
        text: [
          'A forest usually brings to mind something vast. Yet in cities from Tokyo to Paris, a growing number of forests cover no more ground than a tennis court. They are planted on school fields, beside car parks and along railway lines.',
          'The idea goes back to the Japanese botanist Akira Miyawaki, who noticed that the old woodland around temples contained species that had vanished from modern plantations. From the 1970s he developed a method based on what he saw. The soil is first improved with organic matter. Many native species are then planted together, very close to one another, so that the young trees compete for light and grow upwards quickly.',
          'The plots need watering and weeding for the first two or three years. After that they are largely left alone, which is part of their appeal to councils with little money for maintenance.',
          'Supporters say that such forests grow faster and shelter more wildlife than ordinary plantings. Studies of small plots in Europe have indeed counted more insects and plants there than in nearby woodland. Critics reply that some of the claims are based on short studies, and that close planting means many of the young trees die.',
          'There is also a question of scale. A tiny forest can cool a playground and give children somewhere to watch beetles, but it stores very little carbon compared with an established wood. As one ecologist put it, planting a small forest is a poor excuse for cutting down a large one.',
        ],
        questions: [
          { q: 'Tiny forests are found only in Japan.', options: ['False', 'True', 'Not Given'] },
          { q: 'Miyawaki was influenced by woodland near temples.', options: ['True', 'False', 'Not Given'] },
          { q: 'Most tiny forests are paid for by private companies.', options: ['Not Given', 'True', 'False'] },
          { q: 'Why are the trees planted close together?', options: ['So that they grow upwards quickly', 'So that they need no water', 'To keep animals out', 'To save money on soil'] },
          { q: 'What attracts councils to these forests?', options: ['They need little care after a few years', 'They can be sold for timber', 'They cost nothing to plant', 'They never lose any trees'] },
          { q: 'What is the ecologist\'s point in the last paragraph?', options: ['Small forests cannot replace large ones', 'Small forests are a waste of time', 'Large forests should be cut down', 'Children prefer small forests'] },
        ],
      },
      {
        kind: 'write', minutes: 40, words: 250, title: 'Writing Task 2',
        task: ['Some people believe that public transport in cities should be free for everyone. Others think that passengers should pay for it.', 'Discuss both views and give your own opinion.', 'Give reasons for your answer and include any relevant examples from your own knowledge or experience.'],
        checklist: ['I discussed both views', 'My own opinion is clear', 'Each paragraph has one main idea with an example', 'I linked ideas with words such as however and as a result', 'I checked verb endings, plurals and articles'],
        model: [
          'City transport is expensive to run, and people disagree about who should pay for it. While there are good arguments for charging passengers, I believe that free travel, paid for through taxes, would benefit most cities.',
          'Those who support fares point out that buses and trains need drivers, fuel and constant repair. If passengers paid nothing, this money would have to come from somewhere else, perhaps from schools or hospitals. They also argue that people value a service more when they pay for it. A free bus could become crowded with passengers making journeys of a few hundred metres that they might otherwise have walked.',
          'On the other hand, free transport could change the way a whole city moves. Many drivers choose the car simply because it is already paid for, whereas a bus ticket feels like an extra cost. Removing that cost would encourage some of them to leave the car at home, which would mean cleaner air and quieter streets. It would also help those who need it most. For a cleaner who takes four buses a day, fares can swallow a large share of a small wage.',
          'In my view, the second argument is stronger, provided that the service is good enough to use. Making a slow, unreliable bus free will attract nobody. Cities should therefore improve their networks first, and then remove fares step by step, beginning with students and people on low incomes.',
          'In conclusion, although fares bring in useful income, the wider advantages of free public transport outweigh the cost. Roads, after all, are free to use, and we rarely question who pays for them.',
        ],
      },
      {
        kind: 'speak', title: 'Speaking',
        prompts: [
          { q: 'Let\'s talk about food. What did you like to eat when you were a child?', seconds: 30, model: 'I was crazy about mangoes. We had a tree behind my grandmother\'s house, so in May my cousins and I ate them all day. I still like them, but shop mangoes never taste quite as good.' },
          { q: 'Do you prefer to eat at home or in restaurants?', seconds: 30, model: 'At home, on the whole. It\'s cheaper, and I find it more relaxing. Having said that, I love going out for a birthday, because then nobody has to do the washing-up.' },
          { q: 'Describe a skill you would like to learn. You should say what it is, why you want to learn it, how you would learn it, and explain how it would change your life.', prep: 60, seconds: 120, model: 'A skill I\'d really like to learn is swimming. It may sound basic, but I grew up far from any pool, so I never had the chance. The main reason is safety. A couple of years ago I went on a boat trip with friends, and I spent the whole time holding on to the side while they were jumping in. If I learned, I\'d take proper lessons rather than watch videos, because you can\'t learn it on dry land. I\'d probably start with an adult beginners\' class twice a week. As for how it would change my life, I think it would give me confidence, not only in water. Learning something as an adult proves that it isn\'t too late, and that is a feeling I\'d like to have.' },
          { q: 'Should schools teach more practical skills, such as cooking and repairing things?', seconds: 60, model: 'I think so, yes. Exams matter, but plenty of young people leave school unable to cook a simple meal or read a bill. If schools gave them even one hour a week, they would be more independent. The difficulty is time, of course. Something else would have to go, and parents may not agree on what.' },
        ],
        checklist: ['I answered the question directly', 'I gave reasons and an example', 'I kept going without long stops', 'I used a range of words and tenses'],
      },
    ],
  },
  {
    id: 'ielts-2', course: 'ielts', title: 'IELTS practice test 2', about: 'All four parts, about 45 minutes',
    parts: [
      {
        kind: 'listen', minutes: 7, title: 'Renting a room', intro: 'A woman phones a landlord about a room to rent.',
        lines: [
          'a: Hello, is that Mr Harris? I am calling about the room on Elm Road.',
          'b: Yes, it is still available. Would you like to know more about it?',
          'a: Please. How much is the rent?',
          'b: It was four hundred and eighty a month, but I have just reduced it to four hundred and fifty.',
          'a: And does that include bills?',
          'b: It covers water and internet. Electricity is separate, and the tenants share it equally.',
          'a: I see. How many people live there?',
          'b: Two at the moment, both nurses. You would make three.',
          'a: Is the room furnished?',
          'b: It has a bed and a wardrobe. There was a desk, but the last tenant bought it from me, so you would need your own.',
          'a: That is all right, I have one. When could I move in?',
          'b: The room is being painted next week. It will be ready on the third of March.',
          'a: Good. And how far is it from the hospital? I start work there soon.',
          'b: About ten minutes on foot. By car it takes longer, funnily enough, because of the one-way streets.',
          'a: Could I come and see it?',
          'b: I am away until Wednesday. How about Thursday at six?',
          'a: I finish at six. Could we make it half past?',
          'b: Half past six on Thursday it is.',
        ],
        questions: [
          { q: 'How much is the rent now?', options: ['450 a month', '480 a month', '415 a month', '418 a month'] },
          { q: 'What is not included in the rent?', options: ['Electricity', 'Water', 'Internet', 'Painting'] },
          { q: 'How many people live in the house at the moment?', options: ['Two', 'Three', 'Four', 'One'] },
          { q: 'What furniture will the woman need to bring?', options: ['A desk', 'A bed', 'A wardrobe', 'Nothing'] },
          { q: 'When will the room be ready?', options: ['3 March', '30 March', '3 May', '13 March'] },
          { q: 'When will they meet?', options: ['Thursday at 6:30', 'Thursday at 6:00', 'Wednesday at 6:30', 'Wednesday at 6:00'] },
        ],
      },
      {
        kind: 'read', minutes: 10, title: 'The other half of the night',
        text: [
          'Waking at two in the morning and lying awake for an hour is widely seen as a problem. According to the historian Roger Ekirch, our ancestors might have been surprised by our concern.',
          'While researching a book about the night, Ekirch kept meeting an odd phrase in old documents: first sleep. In court records, diaries and medical books from before the Industrial Revolution, people wrote of a first and a second sleep, separated by an hour or more of quiet wakefulness. They used that time to pray, to talk, to look after the fire or simply to think about their dreams. None of the writers explained the habit, which suggests that they considered it ordinary.',
          'Ekirch believes that artificial light changed the pattern. As street lamps and, later, electric light spread, evenings grew longer and bedtime moved later. Sleep was pressed into a single block, and by the twentieth century the older habit had been forgotten.',
          'Not everyone is convinced that it was universal. When researchers studied three communities in Africa and South America that live without electricity, they found that people generally slept through the night in one stretch. Divided sleep may have been a response to the long winter nights of northern Europe rather than a natural human pattern.',
          'What the debate does offer is some comfort. Doctors often note that worrying about being awake does more to keep people awake than whatever woke them. Knowing that others once treated the hour as useful may be enough to send some of us back to sleep.',
        ],
        questions: [
          { q: 'Ekirch\'s book about the night sold many copies.', options: ['Not Given', 'True', 'False'] },
          { q: 'The old documents explain why people slept twice.', options: ['False', 'True', 'Not Given'] },
          { q: 'Some people used the waking hour for conversation.', options: ['True', 'False', 'Not Given'] },
          { q: 'What does Ekirch think ended the older pattern?', options: ['Artificial light', 'Longer working hours', 'Medical advice', 'Colder winters'] },
          { q: 'What did the study of three communities show?', options: ['Most people slept in one stretch', 'Most people slept twice', 'People slept badly without light', 'People went to bed very late'] },
          { q: 'What is the writer\'s final message?', options: ['Being awake at night need not worry us', 'Everyone should sleep twice', 'We should see a doctor if we wake', 'Dreams are useful'] },
        ],
      },
      {
        kind: 'write', minutes: 20, words: 150, title: 'Writing Task 1',
        task: ['The table shows how people in one town spent their free time in 2005 and 2025, as a percentage of all free time.', 'Summarise the information by selecting and reporting the main features, and make comparisons where relevant.'],
        table: [['Activity', '2005', '2025'], ['Watching TV', '38%', '19%'], ['Using a phone or computer', '12%', '34%'], ['Meeting friends', '22%', '17%'], ['Sport and exercise', '10%', '14%'], ['Reading', '11%', '8%'], ['Other', '7%', '8%']],
        checklist: ['My first sentence paraphrases the task', 'I gave an overview of the main changes', 'I used exact figures from the table', 'I compared, and did not list every number', 'I gave no opinions or reasons'],
        model: [
          'The table compares the share of free time that residents of one town gave to different activities in 2005 and 2025.',
          'Overall, the most striking change was the move away from television towards phones and computers, which became the most popular activity. Time spent on reading and on meeting friends also fell, whereas exercise became slightly more common.',
          'In 2005, watching television was by far the main pastime, at 38% of free time. Twenty years later the figure had halved, to 19%. Over the same period, the proportion of time spent on phones and computers almost tripled, from 12% to 34%.',
          'Meeting friends was the second most popular activity in 2005, at 22%, but it dropped to 17% and fell to third place. Reading declined more gently, from 11% to 8%. By contrast, sport and exercise rose from 10% to 14%, overtaking reading by a clear margin. Other activities remained almost unchanged, at 7% and 8%.',
        ],
      },
      {
        kind: 'speak', title: 'Speaking',
        prompts: [
          { q: 'Let\'s talk about where you live. What do you like about your area?', seconds: 30, model: 'What I like most is that everything is close. I can walk to the market, the gym and the metro in ten minutes. It does get noisy in the evening, but you get used to it.' },
          { q: 'Has your area changed much in recent years?', seconds: 30, model: 'Quite a lot, actually. When I moved in there were mostly small houses, and now there are tall apartment blocks everywhere. The roads are better, but I miss the trees.' },
          { q: 'Describe a time when you helped someone. You should say who you helped, what the problem was, what you did, and explain how you felt about it.', prep: 60, seconds: 120, model: 'I\'d like to talk about a time I helped a neighbour of mine, an elderly man called Mr Rao. One evening I found him outside the building looking quite upset. He\'d received a message saying that his bank account would be closed unless he sent a code. Luckily, he hadn\'t replied yet. I sat down with him, showed him that the message came from an ordinary phone number, and we called the bank together using the number on his card. They confirmed that it was a trick. After that I helped him block the sender. How did I feel? Relieved, first of all, because he could have lost his savings. But I was also a little angry that someone would target a person like him. Since then he calls me whenever he gets a strange message, and I\'m glad he does.' },
          { q: 'Are people in cities less helpful than people in villages?', seconds: 60, model: 'People often say so, but I\'m not sure it\'s true. In a village everybody knows you, so of course they help. In a city people are in a hurry and may be more careful with strangers. Still, when there\'s a real emergency, such as a flood, I\'ve seen city people do extraordinary things for one another.' },
        ],
        checklist: ['I answered the question directly', 'I gave reasons and an example', 'I kept going without long stops', 'I used a range of words and tenses'],
      },
    ],
  },
  {
    id: 'toefl-1', course: 'toefl', title: 'TOEFL practice test 1', about: 'All four sections, about 25 minutes',
    parts: [
      {
        kind: 'listen', minutes: 6, title: 'A campus conversation', intro: 'A student talks to a librarian.',
        lines: [
          'a: Hi. I tried to renew this book online, but the system would not let me.',
          'b: Let me take a look. Oh, I see. Another student has requested it, so it cannot be renewed.',
          'a: Oh no. My paper is not due until next Monday, and this is my main source.',
          'b: When is the book due? Tomorrow, it looks like. After that there is a fine of fifty cents a day.',
          'a: I guess I could just pay the fine.',
          'b: You could, but then the other student would be stuck. Have you checked whether we have it as an e-book?',
          'a: I did not know you could do that.',
          'b: Here it is. You can read it online for as long as you like, and you can download up to sixty pages.',
          'a: That is perfect. I only need two chapters.',
          'b: Then you can return this copy now. By the way, we run a short workshop on finding sources like this. The next one is on Wednesday at four.',
          'a: I have lab on Wednesdays. Is there another one?',
          'b: The same workshop is recorded. I will send you the link.',
        ],
        questions: [
          { q: 'Why does the student go to the library desk?', options: ['She cannot renew a book', 'She wants to pay a fine', 'She has lost a book', 'She needs help writing a paper'] },
          { q: 'Why can the book not be renewed?', options: ['Another student has asked for it', 'It is already late', 'It is only for use in the library', 'The system is broken'] },
          { q: 'What does the librarian suggest?', options: ['Using the electronic version', 'Paying fifty cents a day', 'Buying the book', 'Asking for more time on the paper'] },
          { q: 'What will the student probably do about the workshop?', options: ['Watch the recording', 'Go on Wednesday at four', 'Skip her lab', 'Ask a friend for notes'] },
        ],
      },
      {
        kind: 'read', minutes: 7, title: 'Paths that people make',
        text: [
          'Look across almost any college lawn and you will see a thin brown line where the grass has worn away. Planners call it a desire path: a route made not by design but by feet, usually because it is shorter than the paved one.',
          'Desire paths appear surprisingly fast. A small number of walkers can weaken the grass, and once a faint trail is visible, others follow it, both because it is easier to walk on and because it signals that the shortcut works. The path then reinforces itself.',
          'Designers have responded in different ways. Some see the paths as damage and block them with fences or bushes, often only to find a new trail around the obstacle. Others treat them as free information. A few campuses are said to have delayed laying sidewalks until students had worn their own routes into the grass, and then paved those.',
          'The idea has spread beyond landscaping. Software designers speak of desire paths when users repeatedly employ a feature in a way nobody intended. In both cases the lesson is the same: what people actually do is often a better guide than what a plan expects of them.',
        ],
        questions: [
          { q: 'What is a desire path?', options: ['A route worn by people walking', 'A paved road on a campus', 'A path planned by designers', 'A trail for wild animals'] },
          { q: 'According to the passage, why do more people follow a faint trail?', options: ['It is easier and seems to work', 'Signs tell them to', 'The paved path is closed', 'They enjoy the view'] },
          { q: 'The word "reinforces" is closest in meaning to', options: ['strengthens', 'hides', 'shortens', 'repairs'] },
          { q: 'What often happens when a path is blocked?', options: ['People make a new one', 'People use the sidewalk', 'The grass grows back', 'The fence is removed'] },
          { q: 'Why does the author mention software?', options: ['To show that the idea applies elsewhere', 'To argue against planning', 'To explain how maps are made', 'To describe a new kind of lawn'] },
        ],
      },
      {
        kind: 'write', minutes: 7, words: 100, title: 'Write an Email',
        task: ['You signed up for a weekend photography class at a community center. The class has been moved to a different building, and nobody told you, so you missed the first session.', 'Write an email to the program manager, Ms. Lopez. In your email: explain what happened; say how you feel about it; ask for a solution.'],
        checklist: ['I covered all three points', 'I used a greeting and a closing', 'The tone is polite but clear', 'I said exactly what I would like to happen', 'I checked my sentences for missing words'],
        model: [
          'Dear Ms. Lopez,',
          'I am writing about the weekend photography class that began last Saturday. I arrived at Room 12 at nine o\'clock, as my confirmation email said, but the room was empty. Another visitor later told me that the class had been moved to the Hill Street building. By the time I found it, the session had ended.',
          'I was quite disappointed, since I had been looking forward to the class for weeks and had not received any message about the change.',
          'Would it be possible to join the first session of another group, or to receive the materials that I missed? If neither can be arranged, I would appreciate a partial refund. Please also confirm the room for this Saturday.',
          'Thank you for your help.',
          'Sincerely,\nDaniel Kim',
        ],
      },
      {
        kind: 'speak', title: 'Take an Interview',
        prompts: [
          { q: 'Thank you for taking part in our study about free time. First, what do you usually do after classes or work?', seconds: 45, model: 'Most days I go for a run, because I sit at a desk all day and I need to move. After that I cook something simple, usually rice and vegetables, and call my sister. On Fridays it\'s different. My friends and I play cards at someone\'s apartment until pretty late.' },
          { q: 'Do you prefer to spend your free time alone or with other people? Why?', seconds: 45, model: 'It depends on the week. If I\'ve been in meetings a lot, I need time alone, and I\'ll read or go for a walk with music. But in general I\'d choose company. For example, last month I went hiking by myself, and at the top I just wished someone was there to share the view.' },
          { q: 'Some people say that phones have made our free time worse. Do you agree?', seconds: 45, model: 'I partly agree. The problem isn\'t the phone but how we use it. I\'ve sat at dinners where nobody talked because everyone was scrolling. On the other hand, my phone is how I found my running group. So I\'d say phones make free time worse only when we let them fill every quiet minute.' },
          { q: 'Should employers give people more free time, even if it means lower pay?', seconds: 45, model: 'I think they should offer the choice. Someone with young children might happily take a four-day week for less money, while a person paying off a loan couldn\'t afford it. What I\'d avoid is one rule for everybody. Companies could test it for six months and see whether the work still gets done.' },
        ],
        checklist: ['I answered in my first sentence', 'I gave one reason and a specific example', 'I filled most of the time', 'I spoke clearly, with natural pauses'],
      },
    ],
  },
  {
    id: 'toefl-2', course: 'toefl', title: 'TOEFL practice test 2', about: 'All four sections, about 30 minutes',
    parts: [
      {
        kind: 'listen', minutes: 6, title: 'An academic talk', intro: 'A professor speaks in a psychology class.',
        lines: [
          'a: Today I want to talk about why we put things off. Procrastination, in other words.',
          'a: Most people assume that it is a problem of managing time. If that were true, a good calendar would fix it. For many of us, it does not.',
          'a: A lot of researchers now see it as a problem of managing feelings. A task makes us anxious or bored, so we avoid it, and for a moment we feel better. That small relief is a reward, and rewards make us repeat a behavior.',
          'a: Here is an example. You need to start a paper. You open the document, feel a little sick, and suddenly decide that the kitchen needs cleaning. Cleaning is not laziness. You are working hard, just not on the thing that worries you.',
          'a: So what helps? First, make the beginning tiny. Do not plan to write the introduction. Plan to write one bad sentence. A tiny step produces less anxiety, so there is less to escape from.',
          'a: Second, and this surprises people, go easy on yourself. In one study, students who forgave themselves for putting off work before a first exam put off less before the next one.',
          'a: For Thursday, please keep a record. Each time you avoid a task, write down not what you did instead, but what you were feeling just before.',
        ],
        questions: [
          { q: 'What is the main idea of the talk?', options: ['Putting things off is mostly about feelings', 'Good calendars prevent procrastination', 'Lazy people procrastinate more', 'Cleaning helps students to focus'] },
          { q: 'Why does the professor mention cleaning the kitchen?', options: ['To show that avoiding a task is not laziness', 'To suggest a useful break', 'To describe a study', 'To explain how to plan time'] },
          { q: 'What does the professor advise students to do first?', options: ['Take a very small step', 'Write the introduction', 'Make a detailed calendar', 'Work with a friend'] },
          { q: 'What was surprising about the study?', options: ['Forgiving themselves helped students', 'Strict students did best', 'Exams reduced anxiety', 'Students cleaned more before exams'] },
          { q: 'What should students write down for Thursday?', options: ['How they felt before avoiding a task', 'What they did instead of a task', 'How long each task took', 'Which tasks they finished'] },
        ],
      },
      {
        kind: 'read', minutes: 7, title: 'Why bridges hum',
        text: [
          'On windy days, some bridges sing. The sound, usually a low hum, can carry for miles, and residents near several well-known bridges have complained about it after repairs or new railings were installed.',
          'The cause is the way that air moves around an object. When wind meets a cable or a thin metal bar, it cannot follow the surface all the way around. Instead it breaks away in small spinning pockets, first from one side and then from the other. Each pocket gives the bar a slight push. If the pushes come at a steady rate that we can hear, the result is a tone.',
          'The pitch depends on two things. Faster wind raises it, and a thicker bar lowers it. This is why a thin wire whistles while a heavy cable moans.',
          'Most of the time the effect is harmless. Trouble begins when the rate of the pushes matches the rate at which the structure naturally vibrates, because the movement can then build up. Engineers prevent this by adding weights that absorb the motion, or by changing the shape of the bars. A spiral ridge wrapped around a cable, for example, breaks up the pockets so that they no longer push together.',
        ],
        questions: [
          { q: 'What does the passage mainly explain?', options: ['How wind makes structures produce sound', 'How to build a quiet road', 'Why old bridges fall', 'How cables are made'] },
          { q: 'According to the passage, what gives the bar a push?', options: ['Spinning pockets of air', 'Passing cars', 'The weight of the bridge', 'Changes in temperature'] },
          { q: 'What would make the tone lower?', options: ['A thicker bar', 'Faster wind', 'A thinner wire', 'A longer bridge'] },
          { q: 'When can the effect become a problem?', options: ['When it matches the natural vibration of the structure', 'When the wind stops suddenly', 'When residents complain', 'When the bars are painted'] },
          { q: 'What is the purpose of a spiral ridge?', options: ['To break up the pockets of air', 'To make the cable stronger', 'To lead water away', 'To raise the pitch'] },
        ],
      },
      {
        kind: 'write', minutes: 10, words: 100, title: 'Write for an Academic Discussion',
        task: ['Your professor is teaching a class on education. Write a post responding to the question. Give and support your own opinion, and add something new to the discussion.', 'Professor Hale: Should universities require every student, whatever their major, to take a course in public speaking?', 'Mia: Yes. Almost every job involves explaining ideas to other people, and most of us only get better at it if we are made to practice.', 'Jorge: I disagree. Some students suffer real anxiety, and a required course could hurt their grades. It should be available but optional.'],
        checklist: ['My opinion is clear in the first lines', 'I responded to a classmate in one sentence, no more', 'I added a new reason of my own', 'I gave a specific example', 'I wrote at least 100 words'],
        model: [
          'I agree with Mia that students should be required to practice speaking, but I would change what we mean by a course. Jorge is right that a graded speech in front of fifty people can do more harm than good. The solution, in my opinion, is to require small discussions instead of performances.',
          'In my own statistics class, we explained one problem a week to a group of three. Nobody called it public speaking, yet by the end of the semester even the quietest students could defend an answer. It also helped us to learn the subject, because you quickly notice what you do not understand when you have to say it aloud.',
          'If every department built this into an existing class, students would gain the skill without an extra course to pay for.',
        ],
      },
      {
        kind: 'speak', title: 'Take an Interview',
        prompts: [
          { q: 'We are doing a study about learning. What is something you learned recently, inside or outside school?', seconds: 45, model: 'I recently learned how to change a bicycle tire. I used to take it to a shop every time, and it cost me about ten dollars. A friend showed me once, and then I did it myself with a video. It took an hour and my hands were black, but I was really proud.' },
          { q: 'Do you learn better from a teacher or by yourself?', seconds: 45, model: 'I learn better with a teacher at the start. If I begin alone, I pick up bad habits and don\'t notice them. That happened when I taught myself guitar. Once I know the basics, though, I prefer to work alone, because I can repeat the hard parts as often as I like.' },
          { q: 'Some schools have stopped giving homework. Is that a good idea?', seconds: 45, model: 'For young children, I think it is. They need sleep and play more than another worksheet. For older students I\'d keep some homework, but make it shorter. In math, for instance, five problems you really think about are worth more than thirty you copy from a friend on the bus.' },
          { q: 'In the future, will people still need teachers?', seconds: 45, model: 'Definitely. Information is already free, and yet people still fail to learn things, because knowing where the answer is doesn\'t make you want it. My best teacher noticed when I\'d given up before I said anything. I think technology will handle practice and marking, and teachers will do more of that human part.' },
        ],
        checklist: ['I answered in my first sentence', 'I gave one reason and a specific example', 'I filled most of the time', 'I spoke clearly, with natural pauses'],
      },
    ],
  },
  {
    id: 'work-1', course: 'work', title: 'Job interview practice', about: 'A thank-you email and five questions, about 15 minutes',
    parts: [
      {
        kind: 'speak', title: 'The interview',
        prompts: [
          { q: 'Thanks for coming in. Could you start by telling me a little about yourself?', seconds: 60, model: 'Of course. I\'m a business graduate, and for the last two years I\'ve worked at a small logistics company, where I look after about forty regular customers. What I enjoy most is finding out why something keeps going wrong and fixing it for good. That\'s why this role caught my eye: you\'re building a team to do exactly that.' },
          { q: 'Tell me about a problem you solved at work or in your studies.', seconds: 90, model: 'Last year our customers kept calling to ask where their deliveries were, sometimes sixty calls a day. My task was to bring that down. I listened to a week of calls and saw that most came on the day before delivery. So I set up a simple text message that went out each evening. Within a month, calls had fallen by about a third, and the team had time for more difficult cases.' },
          { q: 'What would you say is your biggest weakness?', seconds: 60, model: 'I sometimes take too long to ask for help, because I want to solve things myself. It cost me two days on a report last spring. Now I give myself a limit: if I\'m stuck for an hour, I ask someone. It feels uncomfortable, but it works.' },
          { q: 'Why do you want to leave your current job?', seconds: 60, model: 'I\'ve learned a great deal there, and I like the people. But it\'s a team of six, and there isn\'t a next step for me. I\'d like to work on bigger projects with people who know more than I do.' },
          { q: 'Do you have any questions for us?', seconds: 60, model: 'Yes, two, if I may. What would you want the person in this role to have achieved after six months? And what do people who do well here have in common?' },
        ],
        checklist: ['I gave facts and results, not only adjectives', 'I said what I did, not only what we did', 'I stayed positive about other employers', 'I stopped when I had finished my point'],
      },
      {
        kind: 'write', minutes: 8, words: 80, title: 'The thank-you email',
        task: ['Your interview with Ms. Patel is over. Write a short email to her on the same day.', 'Thank her for her time, mention one thing from the conversation, say why you are a good match, and add one fact that you forgot to mention in the interview.'],
        checklist: ['The subject and first line are clear', 'I mentioned something specific from the interview', 'I added one new, useful fact', 'It is short enough to read in one minute', 'I spelled the names correctly'],
        model: [
          'Subject: Thank you, and one more detail',
          'Dear Ms. Patel,',
          'Thank you for your time today. I especially enjoyed hearing how the support team is moving from answering questions to preventing them. That is the part of my current job I like best.',
          'I forgot to mention one thing. When you asked about reporting, I should have said that I built our weekly report myself, and the managers still use it.',
          'If you need anything else, please let me know. I look forward to hearing from you.',
          'Kind regards,\nArjun Mehta',
        ],
      },
    ],
  },
]
