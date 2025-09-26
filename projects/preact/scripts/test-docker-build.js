#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const config = {
  projectRoot: path.resolve(__dirname, '..'),
  dockerImage: 'nailyudha/tauri:latest'
};

// Utility functions
function log(message, type = 'info') {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️';
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

function testDockerEnvironment(arch = 'x86') {
  log(`🧪 Testing Docker build environment for ${arch}...`);
  
  try {
    // Test 1: Check if Docker can run the Tauri image with basic tools
    log(`Testing Docker container execution for ${arch}...`);
    const testCmd = [
      'docker', 'run', '--rm',
      '--platform', `linux/${arch === 'arm64' ? 'arm64' : 'amd64'}`,
      config.dockerImage,
      'bun', '--version'
    ];
    
    execSync(testCmd.join(' '), { stdio: 'inherit' });
    log(`Docker container test passed for ${arch}`, 'success');
    
    // Test 2: Check Rust tools
    log(`Testing Rust toolchain for ${arch}...`);
    const rustTestCmd = [
      'docker', 'run', '--rm',
      '--platform', `linux/${arch === 'arm64' ? 'arm64' : 'amd64'}`,
      config.dockerImage,
      'rustc', '--version'
    ];
    
    execSync(rustTestCmd.join(' '), { stdio: 'inherit' });
    log(`Rust toolchain test passed for ${arch}`, 'success');
    
    // Test 3: Check if the container can access our project files
    log(`Testing project file access for ${arch}...`);
    const fileTestCmd = [
      'docker', 'run', '--rm',
      '--platform', `linux/${arch === 'arm64' ? 'arm64' : 'amd64'}`,
      '-v', `${config.projectRoot}:/app`,
      '-w', '/app',
      config.dockerImage,
      'ls', '-la'
    ];
    
    execSync(fileTestCmd.join(' '), { stdio: 'inherit' });
    log(`Project file access test passed for ${arch}`, 'success');
    
    // Test 4: Check if Tauri CLI can be installed (without dependencies)
    log(`Testing Tauri CLI installation for ${arch}...`);
    const tauriTestCmd = [
      'docker', 'run', '--rm',
      '--platform', `linux/${arch === 'arm64' ? 'arm64' : 'amd64'}`,
      config.dockerImage,
      'sh', '-c', 'bun install -g @tauri-apps/cli && tauri --version'
    ];
    
    execSync(tauriTestCmd.join(' '), { stdio: 'inherit' });
    log(`Tauri CLI installation test passed for ${arch}`, 'success');
    
    // Test 5: Check available Rust targets
    log(`Checking available Rust targets for ${arch}...`);
    const targetTestCmd = [
      'docker', 'run', '--rm',
      '--platform', `linux/${arch === 'arm64' ? 'arm64' : 'amd64'}`,
      config.dockerImage,
      'sh', '-c', 'rustup target list --installed | grep -E "(x86_64|aarch64).*linux.*gnu"'
    ];
    
    try {
      const targets = execSync(targetTestCmd.join(' '), { encoding: 'utf8' });
      log(`Available Linux Rust targets for ${arch}:`, 'info');
      console.log(targets);
      
      // Check for required targets
      const hasX86 = targets.includes('x86_64-unknown-linux-gnu');
      const hasArm64 = targets.includes('aarch64-unknown-linux-gnu');
      
      if (hasX86) {
        log('✅ x86_64-unknown-linux-gnu target available', 'success');
      } else {
        log('❌ x86_64-unknown-linux-gnu target missing', 'error');
      }
      
      if (hasArm64) {
        log('✅ aarch64-unknown-linux-gnu target available', 'success');
      } else {
        log('⚠️ aarch64-unknown-linux-gnu target missing (will be installed during build)', 'warning');
      }
    } catch (error) {
      log('⚠️ Could not check Rust targets (will be handled during build)', 'warning');
    }
    
    log(`🎉 Docker environment test completed for ${arch}!`, 'success');
    
  } catch (error) {
    log(`❌ Docker environment test failed for ${arch}`, 'error');
    log('Please check Docker installation and configuration.', 'error');
    throw error;
  }
}

function testAllArchitectures() {
  log('🧪 Testing Docker build environment for all architectures...');
  
  try {
    testDockerEnvironment('x86');
    log('', 'info'); // Empty line for separation
    testDockerEnvironment('arm64');
    
    log('🎉 All Docker environment tests completed!', 'success');
    log('The Docker build environment is ready for cross-platform compilation.', 'success');
  } catch (error) {
    log('❌ Some Docker environment tests failed', 'error');
    process.exit(1);
  }
}

function showBuildCommands() {
  console.log(`
🚀 Ready to build! Use these commands:

Basic Docker Builds:
  npm run tauri:build:docker:x86      # Build for x86_64 using linux/amd64 platform
  npm run tauri:build:docker:arm64    # Build for ARM64 using linux/arm64 platform
  npm run tauri:build:docker:all      # Build for both architectures using respective platforms

Optimized Docker Builds:
  npm run tauri:build:docker x86 --optimized
  npm run tauri:build:docker arm64 --optimized
  npm run tauri:build:docker all --optimized

Docker Management:
  npm run docker:clean                # Clean Docker system
  npm run docker:info                 # Show Docker information

Note: The Docker build will automatically install missing Rust targets.
For detailed information, see README-DOCKER.md
  `);
}

function main() {
  log('🧪 ManXiangSu Docker Build Environment Test');
  
  testAllArchitectures();
  showBuildCommands();
}

// Run the test
main(); 