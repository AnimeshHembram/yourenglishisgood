# Your English Is Good

Learn English from the first letter to IELTS, TOEFL and work, as a website and as an Android app. Progress stays on the learner's device; there are no accounts and no server.

## Try it

- **Website:** double-click `index.html`. The whole site is inside that one file.
- **Android:** see [docs/ANDROID.md](docs/ANDROID.md).

## Work on it

Needs [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm run dev             # the website, while editing
npm test
npm run build           # remakes index.html, and the website in dist/
npm run build:android   # puts the newest code into the Android project
```

To put the website online, see [docs/WEBSITE.md](docs/WEBSITE.md).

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
| `app/core/` | Checking answers, building exercises, revision, games, progress, sounds, reminders |
| `app/device/` | The only code that differs between the website and Android |
| `app/screens/` | Dashboard, Learner, Games, Settings, Welcome |
| `app/player/` | The lesson and game screen, one file per kind of exercise |
| `app/components/` | Pip, icons, the ruled paper, the slide-up sheet, the top bar |
| `app/styles/` | Styles, written for a phone first and widened from 900 pixels |
| `android/` | The Android project |
| `tests/` | Checks the logic, and that every lesson and game in every course is well formed |

## Not built

- Full-length exams, and marking of essays or speech
- Studio recordings. Sound comes from the device's own English voices
- Meanings in languages other than English and Hindi
- Sign-in and syncing. A backup file moves progress between devices

Fonts: Baloo 2 by Ek Type and Andika by SIL, both SIL Open Font License 1.1.
