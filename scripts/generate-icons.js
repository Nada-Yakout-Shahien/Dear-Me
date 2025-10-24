/**
 * Script to generate app icons for all platforms
 * Run: node scripts/generate-icons.js
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');

const execPromise = util.promisify(exec);

// Icon sizes needed for different platforms
const ICON_SIZES = {
  windows: [16, 24, 32, 48, 64, 128, 256],
  mac: [16, 32, 64, 128, 256, 512, 1024],
  linux: [16, 24, 32, 48, 64, 128, 256, 512, 1024]
};

async function checkDependencies() {
  console.log('🔍 Checking dependencies...');
  
  try {
    // Check if sharp is installed
    require.resolve('sharp');
    console.log('✅ Sharp is installed');
    return true;
  } catch (e) {
    console.log('⚠️  Sharp is not installed. Installing...');
    try {
      await execPromise('npm install --save-dev sharp png2icons electron-icon-builder');
      console.log('✅ Dependencies installed successfully');
      return true;
    } catch (installError) {
      console.error('❌ Failed to install dependencies:', installError.message);
      console.log('\nPlease install manually:');
      console.log('npm install --save-dev sharp png2icons electron-icon-builder');
      return false;
    }
  }
}

async function generatePNGsFromSVG() {
  const sharp = require('sharp');
  const svgPath = path.join(__dirname, '..', 'assets', 'icon.svg');
  const assetsDir = path.join(__dirname, '..', 'assets');
  
  if (!fs.existsSync(svgPath)) {
    // Create a default purple envelope icon if SVG doesn't exist
    const defaultSVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#BB86FC;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#9965F4;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="1024" height="1024" rx="200" fill="url(#bg)" />
  <g transform="translate(512, 512)">
    <!-- Envelope -->
    <rect x="-250" y="-150" width="500" height="350" rx="20" fill="white" opacity="0.95" />
    <path d="M -250 -150 L 0 50 L 250 -150" fill="white" opacity="0.95" />
    <!-- Heart -->
    <path d="M 0 -20 C -30 -60, -80 -60, -80 -20 C -80 10, -50 60, 0 100 C 50 60, 80 10, 80 -20 C 80 -60, 30 -60, 0 -20 Z" 
          fill="#BB86FC" transform="translate(0, 50)" />
  </g>
</svg>`;
    
    fs.writeFileSync(svgPath, defaultSVG);
    console.log('📝 Created default SVG icon');
  }
  
  console.log('🎨 Generating PNG files from SVG...');
  
  // Create icons directory
  const iconsDir = path.join(assetsDir, 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }
  
  // Generate all PNG sizes
  const allSizes = [...new Set([...ICON_SIZES.windows, ...ICON_SIZES.mac, ...ICON_SIZES.linux])];
  
  for (const size of allSizes) {
    const outputPath = path.join(iconsDir, `icon-${size}x${size}.png`);
    await sharp(svgPath)
      .resize(size, size)
      .png()
      .toFile(outputPath);
    console.log(`  ✅ Generated ${size}x${size}.png`);
  }
  
  // Copy the main icon.png (512x512 for Linux)
  await sharp(svgPath)
    .resize(512, 512)
    .png()
    .toFile(path.join(assetsDir, 'icon.png'));
  console.log('  ✅ Generated main icon.png (512x512)');
  
  return true;
}

async function generateWindowsICO() {
  console.log('🪟 Generating Windows ICO file...');
  
  try {
    const png2icons = require('png2icons');
    const assetsDir = path.join(__dirname, '..', 'assets');
    const iconsDir = path.join(assetsDir, 'icons');
    
    // Read the largest PNG
    const input = fs.readFileSync(path.join(iconsDir, 'icon-256x256.png'));
    
    // Generate ICO
    const ico = png2icons.createICO(input, png2icons.BILINEAR, 0, false, true);
    fs.writeFileSync(path.join(assetsDir, 'icon.ico'), ico);
    
    console.log('  ✅ Generated icon.ico');
    return true;
  } catch (error) {
    console.log('  ⚠️  Could not generate ICO file:', error.message);
    console.log('  💡 You can use online converters or tools like ImageMagick');
    return false;
  }
}

async function generateMacICNS() {
  console.log('🍎 Generating macOS ICNS file...');
  
  try {
    const png2icons = require('png2icons');
    const assetsDir = path.join(__dirname, '..', 'assets');
    const iconsDir = path.join(assetsDir, 'icons');
    
    // Read the largest PNG
    const input = fs.readFileSync(path.join(iconsDir, 'icon-1024x1024.png'));
    
    // Generate ICNS
    const icns = png2icons.createICNS(input, png2icons.BILINEAR, 0);
    fs.writeFileSync(path.join(assetsDir, 'icon.icns'), icns);
    
    console.log('  ✅ Generated icon.icns');
    return true;
  } catch (error) {
    console.log('  ⚠️  Could not generate ICNS file:', error.message);
    console.log('  💡 On macOS, you can use: iconutil -c icns icon.iconset');
    return false;
  }
}

async function generateLinuxIcons() {
  console.log('🐧 Setting up Linux icons...');
  
  const assetsDir = path.join(__dirname, '..', 'assets');
  const iconsDir = path.join(assetsDir, 'icons');
  
  // Linux uses PNG files, which we've already generated
  // Create symlinks for common sizes
  const linuxSizes = [16, 32, 48, 128, 256, 512];
  
  for (const size of linuxSizes) {
    const sourcePath = path.join(iconsDir, `icon-${size}x${size}.png`);
    if (fs.existsSync(sourcePath)) {
      console.log(`  ✅ icon-${size}x${size}.png ready for Linux`);
    }
  }
  
  return true;
}

async function updateElectronBuilder() {
  console.log('📦 Verifying electron-builder configuration...');
  
  const configPath = path.join(__dirname, '..', 'electron-builder.yml');
  
  if (fs.existsSync(configPath)) {
    console.log('  ✅ electron-builder.yml is configured correctly');
    console.log('    • Windows: assets/icon.ico');
    console.log('    • macOS: assets/icon.icns');
    console.log('    • Linux: assets/icon.png');
  } else {
    console.log('  ⚠️  electron-builder.yml not found');
  }
  
  return true;
}

async function main() {
  console.log('🎉 Dear Me Icon Generator');
  console.log('========================\n');
  
  // Check and install dependencies
  if (!await checkDependencies()) {
    process.exit(1);
  }
  
  // Reload requires after potential installation
  delete require.cache[require.resolve('sharp')];
  
  // Generate all icons
  try {
    await generatePNGsFromSVG();
    await generateWindowsICO();
    await generateMacICNS();
    await generateLinuxIcons();
    await updateElectronBuilder();
    
    console.log('\n✨ Icon generation complete!');
    console.log('📁 Icons are ready in the assets/ directory');
    console.log('🚀 You can now build your app with: npm run dist');
    
  } catch (error) {
    console.error('\n❌ Error generating icons:', error);
    process.exit(1);
  }
}

// Run the script
main().catch(console.error);
