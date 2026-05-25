@echo off
echo Starting Backend Server on port 5000...
cd /d "%~dp0backend"
npm run dev
