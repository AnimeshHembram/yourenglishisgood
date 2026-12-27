# Your English Is Good

Learn English from the first letter to IELTS, TOEFL and work, in an app for Windows computers. It works without the internet, updates itself, and keeps progress on the computer. There are no accounts and no server.

## Get it

[Download for Windows 10 and 11](https://github.com/AnimeshHembram/yourenglishisgood/releases/latest/download/Your-English-Is-Good-Setup.exe), then open the file. If Windows shows a blue warning, press **More info** and **Run anyway**. [Why it does that](docs/DESKTOP.md).

## Work on it

Needs [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm start           # opens the app
npm run dev         # the same pages in a browser, changing as you edit
npm test
npm run release     # sends a new version to everyone who has the app
```

[docs/DESKTOP.md](docs/DESKTOP.md) explains releases and updates. The same pages also run in a browser: `npm run build` remakes `index.html`, which opens with a double-click, and [docs/WEBSITE.md](docs/WEBSITE.md) covers putting them online.

## Courses

| Course | Units |
|---|---|
| Scratch to Pro | A0 letters, then A1, A2, B1, B2 and C1. Units open in order; a level test finds the starting point |
| IELTS | The test, Listening, Reading, Writing Task 1 and 2, Speaking Parts 1 to 3 |
| TOEFL | The format used since January 2026, by section |
| American English | Words, spelling, sounds, small talk, restaurants, idioms, errands |
| Business and profession | Email, meetings, calls, interviews, resumes, presentations, negotiating, finance, culture |

Hindi meanings show under the English ones in levels A0 to A2 of Scratch to Pro. Settings turns them off.

## Practice tests

Three for IELTS (one is the General Training letter), two for TOEFL, one for American English and one job interview, on the Games page. Each part has its own clock. Listening, reading and sentence building are marked; writing and speaking come back with a model answer and a checklist. They are short versions and give no official score.

## Where things are

| Folder | What is in it |
|---|---|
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
- Sign-in and syncing. A backup file moves progress between computers

Fonts: Baloo 2 by Ek Type and Andika by SIL, both SIL Open Font License 1.1.
