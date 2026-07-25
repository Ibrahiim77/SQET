@echo off
title Employee Hub Presentation Menu
:menu
cls
echo ========================================================
echo        EMPLOYEE HUB DEMO PRESENTATION MENU
echo ========================================================
echo.
echo  [1] Initial Setup (npm run setup)
echo  [2] Start Frontend + Backend Servers (npm run dev)
echo  [3] Run Playwright E2E Tests (Headed Browser)
echo  [4] Run Workflow for TODO-1 (AI-Driven System)
echo  [5] Run Workflow for TODO-2 (Core System)
echo  [6] Run Workflow for TODO-3 (Testing Framework)
echo  [7] Run Workflow for TODO-4 (AI Bug Detection)
echo  [8] Run Workflow for TODO-5 (Autonomous Workflow)
echo  [9] Run Tests with Jira Bug Reporting
echo  [10] Create Jira Task Automatically (No Web UI)
echo  [0] Exit
echo.
echo ========================================================
set /p choice="Select an action to execute: "

if "%choice%"=="1" goto setup
if "%choice%"=="2" goto dev
if "%choice%"=="3" goto test_headed
if "%choice%"=="4" goto todo1
if "%choice%"=="5" goto todo2
if "%choice%"=="6" goto todo3
if "%choice%"=="7" goto todo4
if "%choice%"=="8" goto todo5
if "%choice%"=="9" goto jira_test
if "%choice%"=="10" goto create_task
if "%choice%"=="0" exit
goto menu


:setup
echo.
echo Running npm run setup...
call npm run setup
echo.
pause
goto menu

:dev
echo.
echo Starting dev servers (press Ctrl+C to stop)...
call npm run dev
echo.
pause
goto menu

:test_headed
echo.
echo Running Playwright tests...
call npm run test:headed
echo.
pause
goto menu

:todo1
echo.
echo Running workflow for TODO-1...
call npx tsx scripts/workflow.ts TODO-1
echo.
pause
goto menu

:todo2
echo.
echo Running workflow for TODO-2...
call npx tsx scripts/workflow.ts TODO-2
echo.
pause
goto menu

:todo3
echo.
echo Running workflow for TODO-3...
call npx tsx scripts/workflow.ts TODO-3
echo.
pause
goto menu

:todo4
echo.
echo Running workflow for TODO-4...
call npx tsx scripts/workflow.ts TODO-4
echo.
pause
goto menu

:todo5
echo.
echo Running workflow for TODO-5...
call npx tsx scripts/workflow.ts TODO-5
echo.
pause
goto menu

:jira_test
echo.
echo Running tests with Jira reporting...
call npm run test:with-jira TODO-1
echo.
pause
goto menu

:create_task
echo.
set /p task_title="Enter Task Title: "
set /p task_desc="Enter Task Description (optional): "
echo Creating ticket in Jira...
call npx tsx scripts/create-task.ts "%task_title%" "%task_desc%" "Story"
echo.
pause
goto menu

