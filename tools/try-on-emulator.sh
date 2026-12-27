#!/usr/bin/env bash
# Run by GitHub on an Android emulator: install, open, tap through the first screens, and look for crashes.
set -euo pipefail
APP=dev.animeshhembram.yourenglishisgood
mkdir -p pictures
# A picture is a record, not a check, so a missed one never fails the run.
shot() { for _ in 1 2 3; do adb exec-out screencap -p > "pictures/$1.png" && [ -s "pictures/$1.png" ] && return 0; adb wait-for-device; sleep 3; done; echo "No picture for $1"; }
screen() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true; adb exec-out cat /sdcard/ui.xml 2>/dev/null || true; }
words() { screen | grep -oE '(text|content-desc)="[^"]+"' | head -60 || true; }
# Tap something by the words on it. Android reads the page to screen readers, and so can this script.
tap() {
  for _ in 1 2 3 4 5 6; do
    local at
    at=$(screen | python3 -c '
import re, sys
want = sys.argv[1]
for n in re.findall(r"<node [^>]*>", sys.stdin.read()):
    said = re.search(r" text=\"([^\"]*)\"", n)[1] + " " + re.search(r"content-desc=\"([^\"]*)\"", n)[1]
    b = re.search(r"bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"", n)
    if want in said and b:
        x1, y1, x2, y2 = map(int, b.groups())
        if x2 > x1 and y2 > y1: print((x1 + x2) // 2, (y1 + y2) // 2); break
' "$1" || true)
    if [ -n "$at" ]; then adb shell input tap $at; sleep 3; return 0; fi
    sleep 4
  done
  echo "Could not find \"$1\" on the screen. It shows:"; words; shot "missing"; return 1
}
adb wait-for-device
adb install -r out/your-english-is-good.apk
adb logcat -c
adb shell am start -W -n "$APP/.MainActivity"
sleep 12
shot 1-welcome
# A phone whose web engine was never updated cannot run the app. It must say so instead of staying blank.
if screen | grep -q "Please update your browser"; then echo "Old WebView: the update message is shown, as it should be"; exit 0; fi
tap "Scratch to Pro"
tap "I am new to it"
shot 2-learner
tap "next lesson"
shot 3-lesson-card
adb shell input keyevent KEYCODE_BACK
sleep 2
tap "Games"
shot 4-games
tap "Settings"
shot 5-settings
tap "Dashboard"
shot 6-dashboard
adb shell pidof "$APP" >/dev/null || { echo "The app is not running any more"; adb logcat -d | tail -200; exit 1; }
if adb logcat -d | grep -A25 "FATAL EXCEPTION"; then exit 1; fi
adb logcat -d | grep -i "capacitor\|chromium" | tail -60 > pictures/log.txt || true
# Progress must survive closing the app.
adb shell am force-stop "$APP"
adb shell am start -W -n "$APP/.MainActivity"
sleep 8
tap "Learner"
shot 7-after-restart
