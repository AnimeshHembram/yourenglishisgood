# The web and phone app

One address serves both: https://animeshhembram.github.io/yourenglishisgood/

In a browser it is a website. Installed on a phone it is an app (a progressive web app): its own icon, full screen, and a copy on the phone so it opens without the internet. There is no app store and no server.

## Put a new version online

```
npm run release
```

This updates the Windows app and the phone app together. To update only the website and phones:

```
npm test
npm run build
git add .
git commit -m "What you changed"
git push
```

GitHub Pages shows it after a minute or two. `npm test` also makes sure no key or password goes online; only `npm run release` runs it for you. **Always build first:** the site is the `index.html` and `sw.js` you push, not the files in `app/`.

## How phones install it

| Phone | How |
|---|---|
| Android, Chrome, Edge or Samsung Internet | **Install** on the dashboard, or the browser menu, then **Install app** |
| iPhone and iPad | **Share**, then **Add to Home Screen**. The app shows these steps |
| Inside Instagram or Facebook | Those cannot install anything. The app explains how to open the page in the browser |

An app installed on an iPhone starts empty, even if the person used the website before, because iPhones keep the two apart. A backup file from Settings moves the progress. On Android both share it.

## How updates reach phones

The phone downloads a new version quietly, checks that it is complete, and offers **Update now**. Someone who presses Later gets it the next time the app starts fresh. A lesson is never interrupted, and progress stays as it is.

## What the files do

| File | What it does |
|---|---|
| `index.html` | The whole app in one file, made by the build. It also opens with a double-click |
| `sw.js` | Keeps the offline copy, made by the build from `app/sw.js` |
| `public/app.webmanifest` | The name, icon, colors and shortcuts of the installed app |
| `app/core/pwa.ts` | Installing and updating |
| `app/components/Install.tsx` | The card and the steps people see |

## First-time setup on GitHub

Already done for this project. **Settings**, **Pages**, **Deploy from a branch**, `main`, `/ (root)`.

## Moving to your own domain

Change the address in `app/index.html` (`og:url` and `og:image`) and the `id` in `public/app.webmanifest`. Progress belongs to the address, so people start again unless they bring a backup.

## What to know

- Voices come from the phone or computer, so they sound different from one to the next.
- iPhones do not offer vibration to web apps.
- Browsers too old to run the app show a message asking for an update.
