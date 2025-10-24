@echo off
echo Starting Dear Me Desktop App...
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Check if dist folder exists and has content
if not exist "dist\main\index.js" (
    echo Building application for first run...
    call npm run build
    if errorlevel 1 (
        echo Failed to build application
        pause
        exit /b 1
    )
)

REM Kill any existing node processes
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM electron.exe >nul 2>&1

echo [1/3] Starting Vite development server...
start /B cmd /c "npm run dev:vite"

echo [2/3] Waiting for server to be ready...
timeout /t 3 /nobreak >nul

echo [3/3] Launching Electron desktop window...
set NODE_ENV=development
npm run electron:dev

echo.
echo App launched successfully!
pause
