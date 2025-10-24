# 🚀 Quick Start Guide - Dear Me Desktop App

## ✅ Prerequisites
- Node.js installed (v18 or higher)
- All dependencies installed (`npm install`)

## 🎯 How to Run the Desktop App

### Option 1: Simple One-Click Launch (Windows)
```bash
# Just double-click this file:
run-app.bat
```

### Option 2: Manual Commands
```bash
# Terminal 1 - Start the web server:
npm run dev:vite

# Terminal 2 - Launch Electron (wait 3 seconds after starting vite):
npm run electron:dev
```

### Option 3: Concurrent Development
```bash
# Single command to run both:
npm run dev
```

## 📦 Building for Production

### Windows Users:
```bash
# Double-click:
build-app.bat

# Or run:
npm run dist:win
```

### Mac Users:
```bash
npm run build
npm run dist:mac
```

### Linux Users:
```bash
npm run build
npm run dist:linux
```

## 🎨 Features Working
- ✅ Desktop window launches properly
- ✅ Dark/Light mode toggle
- ✅ Arabic/English language switch
- ✅ All animations working
- ✅ No religious symbols (culturally appropriate icons)
- ✅ Secure context isolation
- ✅ Beautiful pastel themes

## 🔧 Troubleshooting

### App doesn't open?
1. Kill all Node processes: `taskkill /F /IM node.exe`
2. Make sure port 3002 is free
3. Run `npm install` to ensure all dependencies are installed

### Blank white screen?
- The app needs a few seconds to load
- Check if Vite server is running on http://localhost:3002

### CSS not loading?
- Make sure `npm install` completed successfully
- PostCSS and Tailwind must be properly configured

## 🌙 Dark/Light Mode
Click the sun/moon icon in the header to toggle between modes.

## 🌍 Language Support
Click the language button (EN/عربي) to switch between English and Arabic with proper RTL support.

## 📝 Important Notes
- The app stores all data locally (no cloud)
- Your letters are encrypted if you choose
- All icons are culturally neutral (no crosses or religious symbols)
- Security is maintained with contextIsolation and sandbox

## 🎉 Enjoy writing letters to your future self!
