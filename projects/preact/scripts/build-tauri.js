#!/usr/bin/env node

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const config = {
  projectRoot: path.resolve(__dirname, '..'),
  srcTauriDir: path.join(__dirname, '../src-tauri'),
  distDirs: {
    x86: path.join(__dirname, '../dist-x86'),
    arm64: path.join(__dirname, '../dist-arm64')
  },
  targets: {
    x86: 'x86_64-unknown-linux-gnu',
    arm64: 'aarch64-unknown-linux-gnu'
  }
};

// Utility functions
function log(message, type = 'info') {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️';
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

function checkDependencies() {
  log('Checking system dependencies...');
  
  // Check if required system packages are installed
  const requiredPackages = [
    'webkit2gtk-4.0',
    'gtk3',
    'cairo',
    'gdk-pixbuf2',
    'glib2',
    'dbus',
    'openssl'
  ];
  
  for (const pkg of requiredPackages) {
    try {
      execSync(`pkg-config --exists ${pkg}`, { stdio: 'ignore' });
    } catch (error) {
      log(`Missing dependency: ${pkg}`, 'warning');
      log(`Please install: sudo pacman -S ${pkg}`, 'warning');
    }
  }
  
  // Check Rust toolchain
  try {
    execSync('rustc --version', { stdio: 'ignore' });
    log('Rust toolchain found');
  } catch (error) {
    log('Rust not found. Installing via npx...', 'warning');
    try {
      execSync('npx @tauri-apps/cli install', { stdio: 'inherit' });
    } catch (installError) {
      log('Failed to install Rust via npx. Please install Rust manually.', 'error');
      log('Visit: https://rustup.rs/', 'error');
      process.exit(1);
    }
  }

  // Check Tauri CLI version
  try {
    const tauriVersion = execSync('npx tauri --version', { encoding: 'utf8' }).trim();
    log(`Tauri CLI version: ${tauriVersion}`);
    if (!tauriVersion.includes('2.')) {
      log('Warning: Tauri CLI version should be 2.x for best compatibility', 'warning');
    }
  } catch (error) {
    log('Tauri CLI not found or version check failed', 'warning');
  }
}

function generateIcons() {
  log('Generating application icons...');
  try {
    execSync('npm run generate:icons', { 
      cwd: config.projectRoot, 
      stdio: 'inherit' 
    });
    log('Icons generated successfully', 'success');
  } catch (error) {
    log('Icon generation failed. Using fallback icons.', 'warning');
  }
}

function buildWebApp(arch) {
  log(`Building web application for ${arch}...`);
  try {
    execSync(`npm run build:${arch}`, { 
      cwd: config.projectRoot, 
      stdio: 'inherit' 
    });
    log(`Web app built for ${arch}`, 'success');
  } catch (error) {
    log(`Failed to build web app for ${arch}`, 'error');
    throw error;
  }
}

function buildTauri(arch) {
  log(`Building Tauri application for ${arch}...`);
  try {
    const target = config.targets[arch];
    
    // Update tauri.conf.json for the target architecture
    updateTauriConfig(arch);
    
    execSync(`cross-env NO_STRIP=true npx tauri build --target ${target}`, { 
      cwd: config.projectRoot, 
      stdio: 'inherit' 
    });
    log(`Tauri app built for ${arch}`, 'success');
  } catch (error) {
    log(`Failed to build Tauri app for ${arch}`, 'error');
    throw error;
  }
}

function updateTauriConfig(arch) {
  const configPath = path.join(config.srcTauriDir, 'tauri.conf.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  
  // Update build configuration for the target architecture
  config.build.frontendDist = `../dist-${arch}`;
  config.build.distDir = `../dist-${arch}`;
  
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  log(`Updated tauri.conf.json for ${arch} architecture`);
}

function copyArtifacts(arch) {
  log(`Copying artifacts for ${arch}...`);
  const sourceDir = path.join(config.srcTauriDir, 'target', config.targets[arch], 'release', 'bundle');
  const destDir = path.join(config.projectRoot, 'deployment', 'tauri', arch);
  
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  
  try {
    execSync(`cp -r ${sourceDir}/* ${destDir}/`, { stdio: 'inherit' });
    log(`Artifacts copied for ${arch}`, 'success');
  } catch (error) {
    log(`Failed to copy artifacts for ${arch}`, 'warning');
  }
}

function buildArchitecture(arch) {
  log(`\n🚀 Starting build for ${arch.toUpperCase()}...`);
  
  try {
    buildWebApp(arch);
    buildTauri(arch);
    copyArtifacts(arch);
    log(`${arch.toUpperCase()} build completed successfully!`, 'success');
    return true;
  } catch (error) {
    log(`${arch.toUpperCase()} build failed!`, 'error');
    return false;
  }
}

function main() {
  const args = process.argv.slice(2);
  const targetArch = args[0] || 'all';
  
  log('🎯 ManXiangSu Tauri 2 Build Script');
  log(`Target: ${targetArch}`);
  
  // Check dependencies
  checkDependencies();
  
  // Generate icons
  generateIcons();
  
  // Build based on target
  let success = true;
  
  if (targetArch === 'all' || targetArch === 'x86') {
    success = buildArchitecture('x86') && success;
  }
  
  if (targetArch === 'all' || targetArch === 'arm64') {
    success = buildArchitecture('arm64') && success;
  }
  
  if (targetArch === 'help') {
    console.log(`
Usage: npm run tauri:build:optimized [target]

Targets:
  x86     - Build for x86_64 architecture
  arm64   - Build for ARM64 architecture  
  all     - Build for both architectures (default)
  help    - Show this help message

Examples:
  npm run tauri:build:optimized x86
  npm run tauri:build:optimized arm64
  npm run tauri:build:optimized all

Requirements:
  - Rust toolchain (rustc, cargo)
  - Tauri CLI 2.x
  - System dependencies: webkit2gtk-4.0, gtk3, cairo, gdk-pixbuf2, glib2, dbus, openssl
    `);
    return;
  }
  
  if (success) {
    log('\n🎉 All builds completed successfully!', 'success');
    log('📦 Artifacts available in: deployment/tauri/', 'success');
  } else {
    log('\n❌ Some builds failed. Check the output above.', 'error');
    process.exit(1);
  }
}

// Run the script
main(); 