# Free and paid

Two files, kept apart on purpose:

| File | What it does |
|---|---|
| `app/content/plan-table.ts` | The Free and Plus table people read on the Plus page. It locks nothing |
| `app/plans.ts` | The real locks. Every feature is free now |

**Plus** is in the menu, and in Settings on phones. While `SELLING` is `false` the page says that Plus is coming soon, and nothing is locked.

## The table

Changing a word in the table never changes a lock, and changing a lock never changes the table, so check both before you sell. A row with `planned` shows that text under the Plus label. Remove it only when the feature really works.

| Row | What works today | What Plus still needs |
|---|---|---|
| Personal learning roadmap | A level test and a roadmap of every stage, the same for everyone | A path made for the person |
| Smart revision system | Spaced review and a mistakes game | Advanced revision |
| Progress reports | The last seven days, six skill scores and totals | Detailed reports |
| IELTS and TOEFL preparation | 21 units and 5 practice tests, all free | A lock that leaves the introductory part open |
| Career English toolkit | 12 units and 1 interview practice, all free | The same kind of lock |
| Advanced mock tests and analytics | The tests, with the last score kept | Analytics, and a lock for some of the tests |
| Speaking and conversation practice | Recording and comparing, and conversations with choices | Advanced practice |

Always free, by decision: every level of Scratch to Pro, American and British English, grammar, vocabulary, games, the diary, the weather and wallpapers. A test checks this.

## Choose what is free

Each feature has a rule:

| `free:` | Meaning |
|---|---|
| `true` | Free for everyone |
| `false` | Only in the paid plan |
| `3` | Free three times a day, without limit in the paid plan |

Features marked `onOff` can only be `true` or `false`.

```
npm run try:plans
```

shows the app with paying switched on, on your computer only. Nobody else sees it.

## Keys

Someone who pays gets a key, a long text that starts with `PLUS.`. They paste it in **Plus**. The app checks it by itself, without the internet or an account, and it works on the website, on phones and in the Windows app.

Once, on your own computer:

```
npm run keys:setup
```

This makes a private key in a folder called `your-english-is-good-keys` in your user folder, outside the project. Copy it somewhere safe. **Never share it or put it on GitHub.** Anyone who has it can make keys, and without it you cannot make more. It also writes `app/public-key.ts`, which is safe to commit.

For each buyer:

```
npm run keys:new -- "Buyer name"
npm run keys:new -- "Buyer name" 365
```

The first key is for life, the second for 365 days. Every key is added to `keys-sold.csv` in the same folder.

To stop a key, for example after a refund, put its number in `STOPPED` in `app/plans.ts` and release a new version.

## Before you sell

1. Build what the table marks as planned, or take those rows out. Then set the rules in `app/plans.ts` to match the table.
2. Run `npm run keys:setup` and commit `app/public-key.ts`.
3. Fill in `price`, `buy` (the address of your payment page) and `help` in `PLUS`.
4. Solve the points below.
5. Set `SELLING` to `true`, run `npm test`, and release. The test stops you if something from steps 2 and 3 is missing.

## What must change first

- **Website address.** GitHub Pages does not allow a site that is mainly for selling or for a paid online service. Move the website to a host that allows it. Progress belongs to the address, so do this before there are many learners.
- **Weather.** The free Open-Meteo plan does not cover apps with subscriptions. Buy their plan or remove the weather.

## What this can and cannot stop

Keys cannot be forged. But the whole app runs on the learner's device and its code is public, so a skilled person can change their own copy to open everything, and a buyer can give their key to a friend. Stopping that needs accounts and a server that holds the paid lessons.

## Promises the code keeps

- Nobody loses anything they made. Diary pages, progress and backups stay open in every plan.
- Erasing progress or restoring a backup never removes a bought plan.
- When a plan ends, the app goes back to the free rules.
