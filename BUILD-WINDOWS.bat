@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo LANVERSE Windows Installer Builder
echo ============================================
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js 22 LTS is required on the build machine.
  echo Download it from https://nodejs.org/
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm was not found. Reinstall Node.js with npm enabled.
  pause
  exit /b 1
)
echo Installing dependencies...
call npm install
if errorlevel 1 goto :failed
echo Building LANVERSE installer and portable ZIP...
call npm run build:windows
if errorlevel 1 goto :failed
echo.
echo SUCCESS. Check the release folder for the installer and portable ZIP.
explorer "%~dp0release"
pause
exit /b 0
:failed
echo.
echo BUILD FAILED. Read the error output above and fix the reported issue.
pause
exit /b 1
