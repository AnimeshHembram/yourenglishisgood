# Your English Is Good

Learn English from the first letter to IELTS, TOEFL and work, on a phone or a computer. Free, with no account.

### [▶ Open the app](https://animeshhembram.github.io/yourenglishisgood/)

**On a phone**, open the link and press **Install**, or **Show me how**. It gets its own icon, opens full screen and works without the internet. It needs no app store and updates itself.

**On a computer**, it runs in the browser with nothing to install. Hold **Ctrl** (**Cmd** on a Mac) while you press the link to open it in a new tab.

<img src="docs/pictures/dashboard.png" width="190" alt="Dashboard with streak, XP and daily quests" /> <img src="docs/pictures/learner.png" width="190" alt="The path through a course" /> <img src="docs/pictures/lesson.png" width="190" alt="A question with a right answer" /> <img src="docs/pictures/games.png" width="190" alt="Practice tests and games" />

### [⬇ Download the Windows app](https://github.com/AnimeshHembram/yourenglishisgood/releases/latest/download/Your-English-Is-Good-Setup.exe)

For Windows 10 and 11. It works without the internet and updates itself. If Windows shows a blue warning, press **More info** and **Run anyway** ([why it does that](docs/DESKTOP.md)).

Progress stays on each phone or computer. A backup file in Settings moves it from one to another.

## Work on it

Needs [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm start           # opens the app
npm run dev         # the same pages in a browser, changing as you edit
npm test
npm run release     # sends a new version to every phone and every Windows app
```

[docs/DESKTOP.md](docs/DESKTOP.md) explains releases and updates. [docs/WEBSITE.md](docs/WEBSITE.md) explains the web and phone app: `npm run build` remakes it as `index.html` and `sw.js`, and pushing them to `main` puts it online.

## Courses

| Course | Units |
|---|---|
| Scratch to Pro | A0 letters, then A1, A2, B1, B2 and C1. Units open in order; a level test finds the starting point |
| IELTS | The test, Listening, Reading, Writing Task 1 and 2, Speaking Parts 1 to 3 |
| TOEFL | The format used since January 2026, by section |
| American English | Words, spelling, sounds, small talk, restaurants, idioms, errands |
| British English | Words, spelling, sounds, small talk, politeness, food, getting around, idioms, doctors, school and the year |
| Business and profession | Email, meetings, calls, interviews, resumes, presentations, negotiating, finance, culture |

Hindi meanings show under the English ones in levels A0 to A2 of Scratch to Pro. Settings turns them off.

Every unit ends with **Use it**: type sentences you hear, write your own and say one aloud.

## In the Learner

- **Today's review** brings back words and sentences just before you would forget them.
- **Roadmap** shows every stage of the course, what is finished, where you are and how many lessons are left.
- **Notebook** keeps what you have learned: words, sentences, grammar notes and the sentences you wrote. Search looks through the whole course.
- **Progress** shows your last seven days. It also shows six skills, from vocabulary to writing, with a practice round for each.

## Plus tools

Built and open to everyone while Plus is not on sale. No AI: fixed rules make the plan and the advice.

- **Your plan** (in Roadmap): choose days, minutes and a date. It picks today's tasks, says why, and tells you if you are on time.
- **Smart revision**: what is fading, what comes back this week, and rounds built from it.
- **Detailed report**: compares weeks and months, and shows what your practice tests say.
- **Speaking studio**: 24 timed topics with follow-up questions, conversations where you speak a part, and repeating after the voice. It measures time and silence. It does not score pronunciation. Recordings are not kept.
- **Career toolkit**: twelve texts for jobs, interviews and work, ready to fill in and copy.

[docs/PLANS.md](docs/PLANS.md) explains what is free, what is Plus and how to sell it.

## Diary

A page for every day, opened from the dashboard. It saves while you write, suggests ideas and lets you practise words from your lessons. The diary stays on your device and in the backups you save yourself. It is not locked with a password.

## Weather

The streak card shows the real weather of the last seven days and the temperature now, once a city is chosen. It comes from [Open-Meteo](https://open-meteo.com/), which is free for apps that do not make money. Only the city's location is sent, never progress or the diary.

## Dictation

The record on the dashboard plays a round of listening and writing in three parts:

1. **Three questions** from the next lesson.
2. **Write the words.** Five words are read out, with the meaning on screen.
3. **Write the paragraph.** A short text is read out, whole and in pieces, and marked word by word. It grows from 4 words at A0 to about 90 at C1.

## Practice tests

Three for IELTS (one is the General Training letter), two for TOEFL, one for American English and one job interview, on the Games page. Each part has its own clock. Listening, reading and sentence building are marked; writing and speaking come back with a model answer and a checklist. They are short versions and give no official score.

## Where things are

| Folder | What is in it |
|---|---|
| `app/plans.ts` | What is free and what is paid. Nothing is paid yet. See [docs/PLANS.md](docs/PLANS.md) |
| `app/content/` | Lessons, one text file per course. See [docs/EDITING-LESSONS.md](docs/EDITING-LESSONS.md) |
| `app/core/` | Checking answers, building exercises, revision, games, progress, sounds, voices |
| `app/screens/` | Dashboard, Learner, Games, Settings, Welcome |
| `app/player/` | The lesson and game screen, one file per kind of exercise |
| `app/components/` | Pip, icons, the ruled paper, the slide-up sheet, the top bar |
| `app/styles/` | Styles, for small windows first and wide ones from 900 pixels |
| `desktop/` | The window around the app, its updates and its releases |
| `tests/` | Checks the logic, and that every lesson and game in every course is well formed |

## Not built

- Full-length exams, and marking of essays or speech
- Mac and Linux versions
- Studio recordings. Sound comes from the computer's own English voices
- Meanings in languages other than English and Hindi
- Reminders on phones. They need a server to send them
- Sign-in and syncing. A backup file moves progress between computers

Fonts: Patrick Hand and Patrick Hand SC by Patrick Wagesreiter, SIL Open Font License 1.1.
