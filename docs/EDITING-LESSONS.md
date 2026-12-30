# Editing lessons and practice tests

Practice tests are in `app/content/mocks.ts`, explained at the end of this page. Each course is one file in `app/content/`: `pro.txt`, `ielts.txt`, `toefl.txt`, `us.txt`, `uk.txt`, `work.txt`. Any text editor works; save as UTF-8.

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

## Hindi meanings

`app/content/hindi.txt` has one line for each word or sentence, `word = Hindi`, and `! Note title = Hindi` for the notes. The left side must match the English exactly. They show in levels A0 to A2.

## Rules for a unit

Each unit has 8 words, 5 sentences, 1 note, and a conversation or a reading text. A word may appear only once in a course, and its meaning must not contain the word itself. Run `npm test` after editing; it names the line or the word if something is wrong. Then `npm start` shows it in the app, and `npm run release` sends it to everyone.

## Dictation paragraphs

`app/content/paragraphs.txt` has eight for each level, one per line as `Title = Text`, under `== A0` to `== C1`. The app puts them in order of length. Write numbers as words, and avoid words that British and American English spell differently.

## Practice tests

`app/content/mocks.ts` holds every practice test. Copy one, give it a new `id`, and change the words.

| Part | What it needs |
|---|---|
| `listen` | `lines`, each starting `a: ` or `b: ` for the two speakers, and `questions`. Leave `lines` empty when each question has its own `say` |
| `read` | `text`, one entry per paragraph, and `questions` |
| `write` | `words` to aim for, the `task`, a `checklist` and a `model` answer at least that long. `table` is optional |
| `speak` | `prompts`, each with `seconds` to talk, optional `prep` seconds and a `model` answer, and a `checklist` |

A question has one of these:

- `options`: the first is the right one; the app mixes them
- `typed`: every answer that counts as right, such as `['12', 'twelve']`
- `build`: the pieces of a sentence in the right order, with other right orders in `also`

Add `say` to a question for a line that is heard once. Add `hear: true` to a speaking prompt for a sentence to repeat. A test can have several parts of the same kind.
 Leave the `id` alone once people use a test, because their last score is stored under it.

## Speaking topics and work texts

`app/content/talks.txt` holds the topics of the speaking studio, one on each line under `== everyday`, `== exam` or `== work`:

```
id | question | seconds to think | seconds to speak | points ; points | beginnings ; beginnings | follow-up ; follow-up
```

`app/content/toolkit.ts` holds the texts of the career toolkit. `{name}` marks a gap, and every gap needs a field with the same name. `npm test` checks both.
