@echo off
echo ====================================
echo Dear Me - Icon Generator for Windows
echo ====================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo Installing required dependencies...
call npm install --save-dev sharp png2icons

echo.
echo Generating icons...
node scripts/generate-icons.js

echo.
echo ====================================
echo Icon generation complete!
echo ====================================
echo.
echo Icons have been created in the assets/ directory:
echo - icon.ico (Windows)
echo - icon.png (Linux)
echo - icon.icns (macOS - if supported)
echo.
echo You can now build your app with: npm run dist
echo.
pause
