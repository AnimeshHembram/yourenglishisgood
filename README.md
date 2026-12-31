# Your English Is Good

Learn English from the first letter to IELTS, TOEFL and work, on a phone or a computer. Lessons, games, dictation, practice tests, a speaking studio and a diary. No account.

Everything is free now. Some extra tools will belong to a paid plan, **Plus**, later. All of Scratch to Pro, American and British English, vocabulary and the core games stay free.

### [▶ Open the app](https://animeshhembram.github.io/yourenglishisgood/)

**On a phone**, open the link and press **Install**, or **Show me how**. It gets its own icon, opens full screen and works without the internet. It needs no app store and updates itself.

**On a computer**, it runs in the browser with nothing to install. Hold **Ctrl** (**Cmd** on a Mac) while you press the link to open it in a new tab.

<img src="docs/pictures/dashboard.png" width="190" alt="Dashboard with dictation, diary, daily goals and streak" /> <img src="docs/pictures/learner.png" width="190" alt="The path through a course" /> <img src="docs/pictures/lesson.png" width="190" alt="A question with a right answer" /> <img src="docs/pictures/games.png" width="190" alt="Speaking studio and games" />

### [⬇ Download the Windows app](https://github.com/AnimeshHembram/yourenglishisgood/releases/latest/download/Your-English-Is-Good-Setup.exe)

For Windows 10 and 11. It works without the internet and updates itself. If Windows shows a blue warning, press **More info** and **Run anyway** ([why it does that](docs/DESKTOP.md)).

Progress stays on each phone or computer. A backup file in Settings moves it from one to another.

## Courses

| Course | Units | What is in it |
|---|---|---|
| Scratch to Pro | 61 | A0 letters, then A1, A2, B1, B2 and C1. Units open in order; a level test finds the starting point |
| IELTS | 12 | The test, Listening, Reading, Writing Task 1 and 2, Speaking Parts 1 to 3 |
| TOEFL | 11 | The format used since January 2026, by section |
| American English | 11 | Words, spelling, sounds, small talk, restaurants, idioms, errands |
| British English | 11 | Words, spelling, sounds, small talk, politeness, food, getting around, idioms, doctors, school and the year |
| Business and profession | 13 | Email, meetings, calls, interviews, resumes, presentations, negotiating, finance, culture |

Hindi meanings show under the English ones in levels A0 to A2 of Scratch to Pro. Settings turns them off.

Every unit ends with **Use it**: type sentences you hear, write your own and say one aloud.

## In the Learner

- **Today's review** brings back words and sentences just before you would forget them.
- **Roadmap** shows every stage of the course, what is finished, where you are and how many lessons are left.
- **Notebook** keeps what you have learned: words, sentences, grammar notes and the sentences you wrote. Search looks through the whole course.
- **Progress** shows your last seven days. It also shows six skills, from vocabulary to writing, with a practice round for each.

## Dictation

The record on the dashboard plays a round of listening and writing in three parts:

1. **Three questions** from the next lesson.
2. **Write the words.** Five words are read out, with the meaning on screen.
3. **Write the paragraph.** A short text is read out, whole and in pieces, and marked word by word. It grows from 4 words at A0 to about 90 at C1.

## Games

| Group | Games |
|---|---|
| Remember | Revision, Mistakes, Flashcards, Quick mix |
| Words | Match the words, Word scramble, Speed round |
| Sentences | Sentence builder, Missing word |
| Listening and speaking | Listen and identify, Dictation, Say it aloud |
| Writing | Trace letters, Spelling, Write a sentence |

Conversations and short texts join them as you reach their units.

## Practice tests

Three for IELTS (one is the General Training letter), two for TOEFL, one each for American and British English, and one job interview, on the Games page. Each part has its own clock. Listening, reading and sentence building are marked; writing and speaking come back with a model answer and a checklist. They are short versions and give no official score.

## Plus tools

Plus is in the menu, on phones too. It is not on sale yet, so all of its tools are open to everyone. They use no AI: fixed rules make the plan and the advice.

| Tool | What it does | Where |
|---|---|---|
| **Your plan** | Choose days, minutes and a date. It picks today's tasks, says why, and tells you if you are on time | Learner, Roadmap |
| **Smart revision** | What is fading, what comes back this week, and rounds built from it | Learner, Lessons |
| **Detailed report** | Compares weeks and months, and shows what your practice tests say | Learner, Progress |
| **Speaking studio** | 24 timed topics with follow-up questions, conversations where you speak a part, and repeating after the voice | Games |
| **Career toolkit** | Twelve texts for jobs, interviews and work, ready to fill in and copy | Learner, in the business course |

The speaking studio measures time and silence. It does not score pronunciation, and recordings are not kept.

When Plus goes on sale, these tools need it, and so do the IELTS, TOEFL and business units after the first three and every practice test after the first in each course. [docs/PLANS.md](docs/PLANS.md) explains how that works.

## Diary

An open paper diary with a page for every day, opened from the dashboard. Pages turn when you change the day. Pull the left page over, double-click it or press ✕ to close the book, which hides what you wrote until you open it again. It saves while you write, suggests ideas and lets you practise words from your lessons. The diary stays on your device and in the backups you save yourself. It is not locked with a password.

## Notifications

On computers, a bell at the top right lists what needs you: a finished goal to collect, a streak you could lose, today's plan, words to review, mistakes to fix and a new version. Its number counts what you have not looked at. The bell shows only inside the app; it does not send Windows messages.

## Weather

The streak card shows the real weather of the last seven days and the temperature now, once a city is chosen. It comes from [Open-Meteo](https://open-meteo.com/), which is free for apps that do not make money. Only the city is sent, never progress or the diary.

## Your data

- Progress, the diary and the plan stay on the device. There is no account and no server.
- Recordings of your voice are deleted when you leave the page.
- If you add a city, the name you type and its location are sent to Open-Meteo for the weather. The app itself sends nothing else.
- Sentences are read by the voices of your phone, computer or browser. Some browsers use online voices.

## Work on it

Needs [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm start           # opens the app
npm run dev         # the same pages in a browser, changing as you edit
npm test
npm run release     # tests, then sends a new version to every phone and every Windows app
```

`npm run release` stops before sending anything if a test fails. One of the tests looks for keys and passwords, because everything in this project is public. A plain `git push` skips that check.

[docs/DESKTOP.md](docs/DESKTOP.md) explains releases and updates. [docs/WEBSITE.md](docs/WEBSITE.md) explains the web and phone app: `npm run build` remakes it as `index.html` and `sw.js`, and pushing them to `main` puts it online.

## Where things are

| Folder | What is in it |
|---|---|
| `app/plans.ts` | What will be free and what will be paid. Nothing is locked yet. See [docs/PLANS.md](docs/PLANS.md) |
| `app/content/` | Lessons, one text file per course, with the speaking topics, work texts and practice tests. See [docs/EDITING-LESSONS.md](docs/EDITING-LESSONS.md) |
| `app/core/` | Checking answers, building exercises, revision, the plan, reports, games, progress, sounds, voices |
| `app/screens/` | Dashboard, Diary, Learner, Games, Plus and its tools, practice tests, Settings, Welcome |
| `app/player/` | The lesson and game screen, one file per kind of exercise |
| `app/components/` | Pip, icons, the ruled paper, the slide-up sheet, the top bar |
| `app/styles/` | Styles, for small windows first and wide ones from 900 pixels |
| `desktop/` | The window around the app, its updates and its releases |
| `tools/` | Makes the keys for Plus |
| `tests/` | Checks the logic, and that every lesson and game in every course is well formed, and that no secret is in the project |

## Not built

- Paying for Plus. The locks and keys work, but no payment page is connected
- Full-length exams, and marking of essays or speech
- Mac and Linux versions
- Studio recordings. Sound comes from the computer's own English voices
- Meanings in languages other than English and Hindi
- Reminders on phones. They need a server to send them
- Sign-in and syncing. A backup file moves progress between devices

Fonts: Patrick Hand and Patrick Hand SC by Patrick Wagesreiter, SIL Open Font License 1.1.
