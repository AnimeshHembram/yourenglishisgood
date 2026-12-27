@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is needed. Install version 24 or newer from https://nodejs.org and run this again. & pause & exit /b 1)
if not exist node_modules\electron call npm install || (pause & exit /b 1)
call npm start || pause
