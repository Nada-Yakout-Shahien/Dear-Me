@echo off
echo Starting Dear Me Application (Production Mode)...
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

REM Always build for production
echo Building application...
call npm run build
if errorlevel 1 (
    echo Failed to build application
    pause
    exit /b 1
)

echo Launching application in production mode...
call npm run electron

if errorlevel 1 (
    echo Application failed to start
    pause
    exit /b 1
)

pause
