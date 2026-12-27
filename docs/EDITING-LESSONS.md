# Editing lessons and practice tests

Practice tests are in `app/content/mocks.ts`, explained at the end of this page. Each course is one file in `app/content/`: `pro.txt`, `ielts.txt`, `toefl.txt`, `us.txt`, `work.txt`. Any text editor works; save as UTF-8.

| Line starts with | Meaning |
|---|---|
| `== id \| section \| title \| headword \| goal` | A new unit. In `pro.txt` the section is the level, A1 to C1 |
| `+ word = meaning ; note` | A word |
| `> sentence with [right\|wrong\|wrong] = when you would say it ; note` | A sentence with one blank. The first choice is right |
| `~ text` | Another correct spelling or word order for the line above |
| `! Title` | A grammar or strategy note. The lines after it are its text |
| `@ Title` | A conversation. `- text` is the other person. `* right \| wrong \| wrong = what to say` is the learner |
| `# Title` | A reading text. `- text` lines, then `? question = right \| wrong \| wrong` |

Add `say: KOFF` in a note to show how a tricky word sounds.

Each unit has 8 words, 5 sentences, 1 note, and a conversation or a reading text. A word may appear only once in a course, and its meaning must not contain the word itself. Run `npm test` after editing; it names the line or the word if something is wrong. Then run `npm run build` for the website and `npm run build:android` for the app.

## Practice tests

`app/content/mocks.ts` holds every practice test. Copy one, give it a new `id`, and change the words.

| Part | What it needs |
|---|---|
| `listen` | `lines`, each starting `a: ` or `b: ` for the two speakers, and `questions` |
| `read` | `text`, one entry per paragraph, and `questions` |
| `write` | `words` to aim for, the `task`, a `checklist` and a `model` answer at least that long. `table` is optional |
| `speak` | `prompts`, each with `seconds` to talk, optional `prep` seconds and a `model` answer, and a `checklist` |

The first option of a question is the right one; the app mixes them. Leave the `id` alone once people use a test, because their last score is stored under it.
