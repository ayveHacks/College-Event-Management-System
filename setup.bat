@echo off
title College Event Management System - Setup
color 0A

echo.
echo  ===================================================================
echo   COLLEGE EVENT MANAGEMENT SYSTEM - ONE CLICK SETUP
echo  ===================================================================
echo.

REM ── Step 1: Backend dependencies ────────────────────────────────────
echo  [1/4] Installing Backend dependencies...
echo        This may take 1-2 minutes, please wait...
echo.
cd /d "%~dp0backend"
npm install
if %errorlevel% neq 0 (
    echo.
    echo  ERROR: Backend npm install failed!
    echo  Make sure Node.js is installed. Download from: https://nodejs.org
    pause
    exit /b 1
)
echo.
echo  [1/4] Backend dependencies DONE!
echo.

REM ── Step 2: Create MySQL Database + Seed Data ───────────────────────
echo  [2/4] Setting up MySQL database and sample data...
echo        Connecting to MySQL on localhost:3306...
echo.
node database/runSeed.js
if %errorlevel% neq 0 (
    echo.
    echo  WARNING: Database setup encountered issues.
    echo  Please check that MySQL is running and credentials are correct.
    echo  Credentials are in: backend\.env
    echo.
)

REM ── Step 3: Frontend dependencies ───────────────────────────────────
echo.
echo  [3/4] Installing Frontend dependencies...
echo        This may take 2-3 minutes, please wait...
echo.
cd /d "%~dp0frontend"
npm install
if %errorlevel% neq 0 (
    echo.
    echo  ERROR: Frontend npm install failed!
    pause
    exit /b 1
)
echo.
echo  [3/4] Frontend dependencies DONE!
echo.

REM ── Step 4: Complete ─────────────────────────────────────────────────
echo  [4/4] Setup Complete!
echo.
echo  ===================================================================
echo.
echo   Your login credentials (password for ALL accounts: password)
echo.
echo   ADMIN:     admin@college.edu
echo   ORGANIZER: rajan.mehta@college.edu
echo   ORGANIZER: priya.sharma@college.edu
echo   STUDENT:   ayush.verma@student.edu       (Ayush Verma, CS Year 3)
echo   STUDENT:   sneha.patel@student.edu        (Sneha Patel, IT Year 2)
echo   STUDENT:   rohan.gupta@student.edu        (Rohan Gupta, EC Year 4)
echo   STUDENT:   kavita.singh@student.edu       (Kavita Singh, ME Year 3)
echo.
echo  ===================================================================
echo.
echo   NOW RUN: start_all.bat to launch the application!
echo.
echo  ===================================================================
pause
