@echo off
echo Building Dear Me Desktop App for Production...
echo.

REM Clean previous builds
echo [1/4] Cleaning previous builds...
if exist dist rmdir /S /Q dist

echo [2/4] Building main process (Electron)...
call npm run build:main

echo [3/4] Building renderer process (React)...
call npm run build:renderer

echo [4/4] Creating installer...
call npm run dist:win

echo.
echo Build complete! Check the 'dist' folder for the installer.
pause
