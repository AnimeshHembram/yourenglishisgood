# The Android app

The app and the website are the same code. Only `app/device/android.ts` and `app/device/web.ts` differ: they handle voice, vibration, reminders, the back button, saving and sharing files.

## Get an APK without installing anything

GitHub builds one after every push to `main`.

1. Open the repo's **Actions** tab and the newest **Android app** run.
2. Download **android-app** at the bottom. It is a zip with the APK inside.
3. Send the APK to an Android phone (8.0 or newer) and open it. Android asks you to allow installs from that app the first time.

The same run opens the app on two pretend phones, Android 10 and 15, and keeps the pictures.

## Before you share it: make a signing key, once

Until you do, the APK is named **TEST-ONLY** and each build is signed with a different throwaway key. A phone will not install one over another, so an update would mean uninstalling and losing progress.

```
npm run make-key
```

It prints what to do next: add two secrets on GitHub and keep a copy of the `android-key` folder. Never commit that folder.

## Release a version

1. Change `version` in `package.json`, for example to `1.0.1`, and push.
2. Push a tag with the same number:

```
git tag v1.0.1
git push origin v1.0.1
```

The APK appears on the repo's **Releases** page, ready to link to.

## Work on it on your own computer

You need Node.js 24 and Android Studio.

```
npm run build:android    # put the newest code into the Android project
npm run open:android     # open it in Android Studio, then press Run
```

## What the app asks for

- **Microphone**, the first time someone taps Record in Say it aloud. Recordings stay on the phone and are deleted when they move on.
- **Notifications**, only if they turn on the daily reminder.
