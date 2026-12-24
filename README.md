# Your English Is Good

A web app that teaches English from the first letter to IELTS, TOEFL and work. It runs in the browser. Progress stays in that browser; there are no accounts and no server.

## Run it

Double-click `index.html`. The whole app is inside that one file, so nothing needs installing.

It is made from the files in `src/`. After changing those, run `npm run build` to remake it.

To run the web version on Windows, double-click `start-app.bat` (needs [Node.js](https://nodejs.org) 22 or newer). Or:

```
npm install
npm run dev       # while editing
npm run build     # remakes index.html and the website in dist/
npm run preview   # opens the finished website
npm test
```

To put it online, upload the contents of `dist/` to any static host with HTTPS, such as Cloudflare Pages.

## Courses

| Course | Units |
|---|---|
| Scratch to Pro | A0 letters, then A1, A2, B1, B2 and C1. Units open in order; a level test finds the starting point |
| IELTS | The test, Listening, Reading, Writing Task 1 and 2, Speaking Parts 1 to 3 |
| TOEFL | The format used since January 2026, by section |
| American English | Words, spelling, sounds, small talk, restaurants, idioms, errands |
| Business and profession | Email, meetings, calls, interviews, resumes, presentations, negotiating, finance, culture |

## Not built

- Full timed mock tests, and marking of essays or speech
- Long listening recordings. Sound comes from the device's own English voices
- Meanings in other languages. Everything is explained in simple English, with pictures for first words

## Where things are

- `src/content/*.txt`: lessons, one plain-text file per course. See `docs/EDITING-LESSONS.md`
- `src/content/letters.ts`: the alphabet
- `src/engine/`: answer checking, revision schedule, exercises, the game list, storage, sound
- `src/engine/effects.ts`: the game sounds
- `src/ui/`: Dashboard and Learner (`Home.tsx`), Games and Settings (`pages.tsx`), the exercise screens, and Pip and the confetti (`Fun.tsx`)
- `tests/`: checks that every lesson and game in every course is well formed

Fonts: Andika by SIL and Baloo 2 by Ek Type, both SIL Open Font License 1.1.
