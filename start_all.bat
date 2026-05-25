@echo off
title College Event Management System
color 0B

echo.
echo  ===================================================================
echo   COLLEGE EVENT MANAGEMENT SYSTEM - STARTING...
echo  ===================================================================
echo.
echo  Starting Backend (port 5000)...
start "Backend API - Port 5000" cmd /k "color 0E && echo BACKEND STARTING... && cd /d "%~dp0backend" && npm run dev"

echo  Waiting for backend to initialize...
timeout /t 4 /nobreak > nul

echo  Starting Frontend (port 3000)...
start "Frontend - Port 3000" cmd /k "color 0A && echo FRONTEND STARTING... && cd /d "%~dp0frontend" && npm run dev"

echo.
echo  Waiting for frontend to compile (about 15 seconds)...
timeout /t 15 /nobreak > nul

echo.
echo  Opening browser...
start http://localhost:3000

echo.
echo  ===================================================================
echo   Application is running!
echo.
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:5000/api/health
echo.
echo   Login credentials (password for ALL: password)
echo   Admin:     admin@college.edu
echo   Organizer: rajan.mehta@college.edu
echo   Student:   ayush.verma@student.edu
echo  ===================================================================
echo.
