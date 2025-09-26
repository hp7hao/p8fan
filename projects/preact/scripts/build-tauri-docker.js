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
  },
  dockerImage: 'manxiangsu-tauri-arm64:latest'
};

// Utility functions
function log(message, type = 'info') {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️';
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

function checkDocker() {
  log('Checking Docker availability...');
  try {
    execSync('docker --version', { stdio: 'ignore' });
    log('Docker found');
    
    // Check if Docker daemon is running
    execSync('docker ps', { stdio: 'ignore' });
    log('Docker daemon is running');
    return true;
  } catch (error) {
    log('Docker not found or not running', 'error');
    log('Please install Docker and start the Docker daemon', 'error');
    return false;
  }
}

function checkDockerImage() {
  log('Checking if Docker image exists...');
  try {
    execSync(`docker image inspect ${config.dockerImage}`, { stdio: 'ignore' });
    log('Docker image found', 'success');
    
    // Test if the image can run
    log('Testing if Docker image can run...');
    try {
      execSync(`docker run --rm ${config.dockerImage} echo "Docker image test successful"`, { 
        stdio: 'inherit',
        timeout: 30000 // 30 second timeout
      });
      log('Docker image test passed', 'success');
    } catch (testError) {
      log('Docker image test failed:', 'error');
      log(`Test error: ${testError.message}`, 'error');
      return false;
    }
    
    return true;
  } catch (error) {
    log('Docker image not found. Please build it first using: ./scripts/build-arm64-docker.sh build-image', 'error');
    return false;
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

function buildTauriWithDocker(arch) {
  log(`Building Tauri application for ${arch} using Docker...`);
  try {
    const target = config.targets[arch];
    const distDir = config.distDirs[arch];
    
    log(`Target: ${target}`);
    log(`Dist directory: ${distDir}`);
    
    // Ensure the dist directory exists and has content
    if (!fs.existsSync(distDir)) {
      log(`Dist directory ${distDir} does not exist. Please build the web app first.`, 'error');
      throw new Error(`Dist directory ${distDir} not found`);
    }
    
    // Check if dist directory has content
    const distContents = fs.readdirSync(distDir);
    if (distContents.length === 0) {
      log(`Dist directory ${distDir} is empty. Please build the web app first.`, 'error');
      throw new Error(`Dist directory ${distDir} is empty`);
    }
    
    log(`Dist directory contents: ${distContents.join(', ')}`);
    log(`Using pre-built web app from ${distDir}`);
    
    // Create deployment directory if it doesn't exist
    const deploymentDir = path.join(config.projectRoot, 'deployment', 'tauri', arch);
    if (!fs.existsSync(deploymentDir)) {
      fs.mkdirSync(deploymentDir, { recursive: true });
    }
    log(`Deployment directory: ${deploymentDir}`);
    
    // Create a temporary package.json without local dependencies
    log('Creating temporary package.json...');
    const originalPackageJson = JSON.parse(fs.readFileSync(path.join(config.projectRoot, 'package.json'), 'utf8'));
    const tempPackageJson = {
      ...originalPackageJson,
      dependencies: Object.fromEntries(
        Object.entries(originalPackageJson.dependencies || {}).filter(([name]) => 
          !name.startsWith('@manxiangsu/')
        )
      ),
      devDependencies: Object.fromEntries(
        Object.entries(originalPackageJson.devDependencies || {}).filter(([name]) => 
          !name.startsWith('@manxiangsu/')
        )
      )
    };
    
    const tempPackageJsonPath = path.join(config.projectRoot, 'package.json.docker');
    fs.writeFileSync(tempPackageJsonPath, JSON.stringify(tempPackageJson, null, 2));
    log('Temporary package.json created');
    
    // Create a temporary directory for the build
    const tempBuildDir = path.join(config.projectRoot, 'temp-docker-build');
    if (fs.existsSync(tempBuildDir)) {
      log('Removing existing temp build directory...');
      try {
        fs.rmSync(tempBuildDir, { recursive: true, force: true });
      } catch (cleanupError) {
        log('Failed to remove temp directory, trying with sudo...', 'warning');
        try {
          execSync(`sudo rm -rf "${tempBuildDir}"`, { stdio: 'inherit' });
        } catch (sudoError) {
          log('Failed to remove temp directory even with sudo. Please remove it manually:', 'error');
          log(`sudo rm -rf "${tempBuildDir}"`, 'error');
          throw new Error(`Cannot remove temp directory: ${tempBuildDir}`);
        }
      }
    }
    fs.mkdirSync(tempBuildDir, { recursive: true });
    log(`Temp build directory created: ${tempBuildDir}`);
    
    // Copy necessary files to temp directory
    log('Copying necessary files to temporary build directory...');
    
    // Copy package.json (the filtered version)
    fs.copyFileSync(tempPackageJsonPath, path.join(tempBuildDir, 'package.json'));
    log('package.json copied');
    
    // Copy src-tauri directory
    log('Copying src-tauri directory...');
    execSync(`cp -r ${config.srcTauriDir} ${tempBuildDir}/`, { stdio: 'inherit' });
    log('src-tauri copied');
    
    // Copy dist directory
    log('Copying dist directory...');
    execSync(`cp -r ${distDir} ${tempBuildDir}/dist`, { stdio: 'inherit' });
    log('dist directory copied');
    
    // Copy other necessary files
    log('Copying other necessary files...');
    const filesToCopy = ['vite.config.js', 'index.html', '.cargo'];
    filesToCopy.forEach(file => {
      const sourcePath = path.join(config.projectRoot, file);
      if (fs.existsSync(sourcePath)) {
        if (fs.statSync(sourcePath).isDirectory()) {
          execSync(`cp -r ${sourcePath} ${tempBuildDir}/`, { stdio: 'inherit' });
        } else {
          fs.copyFileSync(sourcePath, path.join(tempBuildDir, file));
        }
        log(`${file} copied`);
      } else {
        log(`${file} not found, skipping`);
      }
    });
    
    // Update Tauri configuration to use the correct dist directory
    log('Updating Tauri configuration...');
    const tauriConfigPath = path.join(tempBuildDir, 'src-tauri', 'tauri.conf.json');
    const tauriConfig = JSON.parse(fs.readFileSync(tauriConfigPath, 'utf8'));
    tauriConfig.build.frontendDist = `../dist`; // Use the actual dist directory we copied
    fs.writeFileSync(tauriConfigPath, JSON.stringify(tauriConfig, null, 2));
    log(`Tauri config updated: frontendDist = ../dist`);
    
    // Create build script to avoid bash command issues
    log('Creating build script...');
    const buildScript = `#!/bin/bash
set -e

echo "Setting up npm configuration for China mirror..."
npm config set registry https://registry.npmmirror.com

echo "Installing dependencies (excluding local packages)..."
npm install

echo "Building Tauri application..."
npm run tauri build

echo "Copying artifacts..."
mkdir -p deployment/tauri/${arch}
cp -r src-tauri/target/${target}/release/bundle/* deployment/tauri/${arch}/ 2>/dev/null || true
echo "Build completed successfully!"
`;
    
    const buildScriptPath = path.join(tempBuildDir, 'build.sh');
    fs.writeFileSync(buildScriptPath, buildScript);
    fs.chmodSync(buildScriptPath, '755');
    log('Build script created and made executable');
    
    // List temp directory contents for debugging
    log('Temp directory contents:');
    const tempContents = fs.readdirSync(tempBuildDir);
    tempContents.forEach(item => {
      const itemPath = path.join(tempBuildDir, item);
      const stats = fs.statSync(itemPath);
      log(`  ${item} (${stats.isDirectory() ? 'dir' : 'file'})`);
    });
    
    // Docker run command for Tauri build
    const dockerCmd = [
      'docker', 'run', '--rm',
      '--platform', `linux/${arch === 'arm64' ? 'arm64' : 'amd64'}`,
      // Mount only the temporary build directory
      '-v', `${tempBuildDir}:/home/nonroot/app`,
      // Mount the deployment directory
      '-v', `${deploymentDir}:/home/nonroot/app/deployment/tauri/${arch}`,
      '-w', '/home/nonroot/app',
      '-e', `TARGET_ARCH=${arch}`,
      '-e', 'CARGO_HTTP_MULTIPLEXING=false',
      '-e', 'NO_STRIP=true',
      '--network', 'host',
      config.dockerImage,
      '/home/nonroot/app/build.sh'
    ];
    
    log('Running Docker command: ' + dockerCmd.join(' '));
    
    try {
      execSync(dockerCmd.join(' '), { 
        cwd: tempBuildDir, 
        stdio: 'inherit' 
      });
    } catch (error) {
      log('Docker command failed with error:', 'error');
      log(`Exit code: ${error.status}`, 'error');
      log(`Error message: ${error.message}`, 'error');
      
      // Try to get more information about what went wrong
      log('Checking if build script exists in temp directory...', 'info');
      if (fs.existsSync(buildScriptPath)) {
        log('Build script exists', 'info');
        const scriptContent = fs.readFileSync(buildScriptPath, 'utf8');
        log('Build script content:', 'info');
        console.log(scriptContent);
      } else {
        log('Build script does not exist!', 'error');
      }
      
      // Check if temp directory has the expected files
      log('Checking temp directory contents...', 'info');
      const tempContents = fs.readdirSync(tempBuildDir);
      log('Temp directory contents: ' + tempContents.join(', '), 'info');
      
      throw error;
    }
    
    // Clean up temporary files
    log('Cleaning up temporary files...');
    try {
      fs.unlinkSync(tempPackageJsonPath);
    } catch (error) {
      log('Warning: Could not remove temporary package.json', 'warning');
    }
    
    try {
      fs.rmSync(tempBuildDir, { recursive: true, force: true });
    } catch (cleanupError) {
      log('Failed to remove temp build directory, trying with sudo...', 'warning');
      try {
        execSync(`sudo rm -rf "${tempBuildDir}"`, { stdio: 'inherit' });
      } catch (sudoError) {
        log('Warning: Could not remove temp build directory. Please remove it manually:', 'warning');
        log(`sudo rm -rf "${tempBuildDir}"`, 'warning');
      }
    }
    log('Cleanup completed');
    
    log(`Tauri app built for ${arch} using Docker`, 'success');
  } catch (error) {
    log(`Failed to build Tauri app for ${arch} using Docker`, 'error');
    log(`Error: ${error.message}`, 'error');
    throw error;
  }
}

function buildArchitectureWithDocker(arch) {
  log(`\n🐳 Starting Docker build for ${arch.toUpperCase()}...`);
  
  try {
    // Check if Docker image exists
    if (!checkDockerImage()) {
      return false;
    }
    
    buildWebApp(arch);
    buildTauriWithDocker(arch);
    
    log(`${arch.toUpperCase()} Docker build completed successfully!`, 'success');
    return true;
  } catch (error) {
    log(`${arch.toUpperCase()} Docker build failed!`, 'error');
    return false;
  }
}

function main() {
  const args = process.argv.slice(2);
  const targetArch = args[0] || 'arm64';
  
  log('🐳 ManXiangSu Tauri ARM64 Docker Build Script');
  log(`Target: ${targetArch}`);
  
  // Check Docker
  if (!checkDocker()) {
    process.exit(1);
  }
  
  // Build based on target
  let success = true;
  
  if (targetArch === 'arm64') {
    success = buildArchitectureWithDocker('arm64');
  } else if (targetArch === 'help') {
    console.log(`
Usage: npm run tauri:build:docker [target]

Targets:
  arm64   - Build for ARM64 architecture (default)
  help    - Show this help message

Examples:
  npm run tauri:build:docker arm64
  npm run tauri:build:docker

Requirements:
  - Docker installed and running
  - manxiangsu-tauri-arm64:latest image built (use: ./scripts/build-arm64-docker.sh build-image)

Note: This uses the locally built manxiangsu-tauri-arm64:latest Docker image
      and copies only necessary files to avoid host node_modules conflicts.
    `);
    return;
  } else {
    log(`Unknown target: ${targetArch}`, 'error');
    log('Use "help" to see available options', 'error');
    process.exit(1);
  }
  
  if (success) {
    log('\n🎉 Docker build completed successfully!', 'success');
    log('📦 Artifacts available in: deployment/tauri/arm64/', 'success');
  } else {
    log('\n❌ Docker build failed. Check the output above.', 'error');
    process.exit(1);
  }
}

// Run the script
main();