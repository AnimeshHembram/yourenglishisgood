# Your English Is Good

Learn English from the first letter to IELTS, TOEFL and work. Free, with no account.

### [▶ Open the web app](https://animeshhembram.github.io/yourenglishisgood/)

Nothing to install. To keep this page open, hold **Ctrl** (**Cmd** on a Mac) while you press the link, and it opens in a new tab.

### [⬇ Download the Windows app](https://github.com/AnimeshHembram/yourenglishisgood/releases/latest/download/Your-English-Is-Good-Setup.exe)

For Windows 10 and 11. It works without the internet and updates itself. If Windows shows a blue warning, press **More info** and **Run anyway** ([why it does that](docs/DESKTOP.md)).

Progress stays on your own computer: in the browser for the web app, in the app for the Windows app. A backup file in Settings moves it from one to the other.

## Work on it

Needs [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm start           # opens the app
npm run dev         # the same pages in a browser, changing as you edit
npm test
npm run release     # sends a new version to everyone who has the app
```

[docs/DESKTOP.md](docs/DESKTOP.md) explains releases and updates. `npm run build` remakes `index.html`, which is the whole web app in one file. It opens with a double-click, and every push to `main` updates it online. See [docs/WEBSITE.md](docs/WEBSITE.md).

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
