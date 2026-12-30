# The desktop app

The app is the same page as the browser version, shown in its own window by Electron. It works without the internet. Progress is never uploaded. If someone chooses a city, its location is sent to Open-Meteo to get the weather, and that is the only service the app may contact apart from GitHub for updates.

## Give it to people

Send them this link. It always gives the newest version:

https://github.com/AnimeshHembram/yourenglishisgood/releases/latest/download/Your-English-Is-Good-Setup.exe

They open the file and the app installs itself, with an icon on the desktop. It needs Windows 10 or 11, 64-bit, and no administrator password.

**The blue warning.** Windows shows "Windows protected your PC" for apps from makers it does not know. People press **More info**, then **Run anyway**. Only a paid signing certificate, and time, make it go away.

## Release a new version

Commit your changes, then:

```
npm run release
```

The website and the phone app get the same version at the same time. That turns 1.0.0 into 1.0.1. Use `npm run release minor` for something bigger, which turns 1.0.1 into 1.1.0. GitHub then builds the installer, opens it on a real Windows computer, lets an installed copy update itself, and publishes the version only if all of that worked.

## How updates reach people

The app looks for a new version when it opens and every six hours, and downloads it quietly. A message then offers **Restart now**. Someone who presses Later gets it when they close the app. Progress stays as it is.

Someone without internet keeps the version they have, and everything goes on working.

## Try it while you work on it

```
npm install
npm start                 # opens the app from your files
npm run make-installer    # makes the installer in out/
```

## Where progress is kept

In `%APPDATA%\your-english-is-good`. `progress.json` there is a second copy, used if the first is ever lost. Uninstalling the app leaves this folder, so installing again brings the progress back.

## The files

| File | What it does |
|---|---|
| `desktop/main.mjs` | The window, saving, the microphone permission, links |
| `desktop/preload.cjs` | The short list of things the page may ask the app to do |
| `desktop/updates.mjs` | Finding, downloading and installing new versions |
| `desktop/try.mjs`, `desktop/try-update.mjs` | The checks GitHub runs |
| `desktop/release.mjs` | `npm run release` |
