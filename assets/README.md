# Dear Me - App Icons

This directory contains all the application icons for the Dear Me app across different platforms.

## Icon Design

The app icon features:
- **Purple gradient background** (#BB86FC to #9965F4) matching the app's accent color
- **White envelope** symbolizing letters
- **Purple heart** representing the emotional connection to your future self
- **Sparkle effects** for a magical, hopeful feeling

## Icon Files

### Platform-specific icons:
- **`icon.ico`** - Windows icon (multiple resolutions: 16x16 to 256x256)
- **`icon.icns`** - macOS icon (16x16 to 1024x1024)
- **`icon.png`** - Linux icon (512x512)
- **`icon.svg`** - Source vector file

### Individual sizes (in `icons/` folder):
- Various PNG files from 16x16 to 1024x1024 for different use cases

## Regenerating Icons

If you need to update the icons:

1. Edit the `icon.svg` file with your preferred vector editor
2. Run the generation script:
   ```bash
   npm run generate-icons
   ```
   Or on Windows:
   ```bash
   generate-icons.bat
   ```

## Color Palette

- **Primary Purple**: #BB86FC
- **Dark Purple**: #9965F4
- **White**: #FFFFFF
- **Background**: Gradient from primary to dark purple

## Usage in App

The icons are automatically used by:
- Electron Builder for app packaging
- The main window in `src/main/index.ts`
- System tray (if implemented)
- App installers and shortcuts

## Design Guidelines

When updating the icon:
1. Maintain the purple color scheme to match the app's branding
2. Keep the envelope/letter metaphor
3. Ensure good visibility at small sizes (16x16)
4. Test on both light and dark backgrounds
5. Maintain the emotional, personal feeling of the app

## Tools

Icons generated using:
- Sharp (for PNG conversion)
- png2icons (for ICO and ICNS generation)
- Custom Node.js script in `scripts/generate-icons.js`
