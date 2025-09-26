#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const iconsDir = path.join(__dirname, '../src-tauri/icons');
const svgPath = path.join(iconsDir, 'icon.svg');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Check if ImageMagick is available
function checkImageMagick() {
  try {
    execSync('magick --version', { stdio: 'ignore' });
    return true;
  } catch (error) {
    try {
      execSync('convert --version', { stdio: 'ignore' });
      return true;
    } catch (error2) {
      return false;
    }
  }
}

// Get the appropriate ImageMagick command
function getImageMagickCommand() {
  try {
    execSync('magick --version', { stdio: 'ignore' });
    return 'magick';
  } catch (error) {
    return 'convert';
  }
}

// Generate PNG icons using ImageMagick
function generatePNGIcons() {
  if (!checkImageMagick()) {
    console.error('ImageMagick is required for icon generation. Please install it first.');
    console.error('On Manjaro/Arch: sudo pacman -S imagemagick');
    console.error('On Ubuntu/Debian: sudo apt install imagemagick');
    console.error('On Fedora: sudo dnf install ImageMagick');
    process.exit(1);
  }

  const magickCmd = getImageMagickCommand();
  const sizes = [32, 128, 256, 512];
  
  sizes.forEach(size => {
    const outputPath = path.join(iconsDir, `${size}x${size}.png`);
    const command = `${magickCmd} -background none -size ${size}x${size} "${svgPath}" "${outputPath}"`;
    
    try {
      execSync(command, { stdio: 'inherit' });
      console.log(`✓ Generated ${size}x${size}.png`);
    } catch (error) {
      console.error(`✗ Failed to generate ${size}x${size}.png`);
    }
  });

  // Generate 128x128@2x.png (256x256)
  const retinaPath = path.join(iconsDir, '128x128@2x.png');
  const retinaCommand = `${magickCmd} -background none -size 256x256 "${svgPath}" "${retinaPath}"`;
  
  try {
    execSync(retinaCommand, { stdio: 'inherit' });
    console.log('✓ Generated 128x128@2x.png');
  } catch (error) {
    console.error('✗ Failed to generate 128x128@2x.png');
  }
}

// Generate ICO file for Windows
function generateICO() {
  const icoPath = path.join(iconsDir, 'icon.ico');
  const magickCmd = getImageMagickCommand();
  const command = `${magickCmd} -background none "${svgPath}" -define icon:auto-resize=256,128,64,48,32,16 "${icoPath}"`;
  
  try {
    execSync(command, { stdio: 'inherit' });
    console.log('✓ Generated icon.ico');
  } catch (error) {
    console.error('✗ Failed to generate icon.ico');
  }
}

// Generate ICNS file for macOS
function generateICNS() {
  const icnsPath = path.join(iconsDir, 'icon.icns');
  const magickCmd = getImageMagickCommand();
  const command = `${magickCmd} -background none "${svgPath}" -define icon:auto-resize=512,256,128,64,32,16 "${icnsPath}"`;
  
  try {
    execSync(command, { stdio: 'inherit' });
    console.log('✓ Generated icon.icns');
  } catch (error) {
    console.error('✗ Failed to generate icon.icns');
  }
}

// Main execution
console.log('🎨 Generating Tauri icons...');

if (!fs.existsSync(svgPath)) {
  console.error('✗ Source SVG icon not found at:', svgPath);
  process.exit(1);
}

generatePNGIcons();
generateICO();
generateICNS();

console.log('✅ Icon generation complete!');
console.log('📁 Icons saved to:', iconsDir); 