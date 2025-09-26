#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const SOURCE_DIR = path.resolve(__dirname, '../../web-app');
const TARGET_DIR = path.resolve(__dirname, '..');
const SCRIPT_DIR = path.resolve(__dirname);

console.log('🚀 Starting React to Preact conversion with bye-react...');
console.log(`Source: ${SOURCE_DIR}`);
console.log(`Target: ${TARGET_DIR}`);

// Create necessary directories
const dirs = [
  path.join(TARGET_DIR, 'src'),
  path.join(TARGET_DIR, 'scripts')
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

// Step 1: Copy source files to a temporary directory for bye-react processing
const tempDir = path.join(TARGET_DIR, 'temp-conversion');
if (fs.existsSync(tempDir)) {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
fs.mkdirSync(tempDir, { recursive: true });

console.log('\n📋 Copying source files for conversion...');

// Copy source files to temp directory
const copyRecursive = (src, dest) => {
  if (fs.statSync(src).isDirectory()) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach(file => {
      copyRecursive(path.join(src, file), path.join(dest, file));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
};

// Copy relevant source files
const sourceFiles = [
  'src',
  'package.json',
  'vite.config.js',
  'index.html'
];

sourceFiles.forEach(file => {
  const sourcePath = path.join(SOURCE_DIR, file);
  const targetPath = path.join(tempDir, file);
  
  if (fs.existsSync(sourcePath)) {
    copyRecursive(sourcePath, targetPath);
    console.log(`✅ Copied: ${file}`);
  } else {
    console.log(`⚠️  Source file not found: ${sourcePath}`);
  }
});

// Step 2: Run bye-react conversion
console.log('\n🔄 Running bye-react conversion...');
try {
  // Change to temp directory and run bye-react
  execSync('bye-react', { 
    stdio: 'inherit', 
    cwd: tempDir 
  });
  console.log('✅ bye-react conversion completed');
} catch (error) {
  console.error('❌ bye-react conversion failed:', error.message);
  console.log('⚠️  Falling back to manual conversion...');
  
  // Fallback to manual conversion
  runManualConversion();
}

// Step 3: Copy converted files to final destination
console.log('\n📦 Copying converted files to final destination...');

const copyConvertedFiles = () => {
  const convertedSrc = path.join(tempDir, 'src');
  const finalSrc = path.join(TARGET_DIR, 'src');
  
  if (fs.existsSync(convertedSrc)) {
    if (fs.existsSync(finalSrc)) {
      fs.rmSync(finalSrc, { recursive: true, force: true });
    }
    copyRecursive(convertedSrc, finalSrc);
    console.log('✅ Copied converted source files');
  }
  
  // Copy other necessary files
  const otherFiles = ['index.html'];
  otherFiles.forEach(file => {
    const sourcePath = path.join(tempDir, file);
    const targetPath = path.join(TARGET_DIR, file);
    
    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, targetPath);
      console.log(`✅ Copied: ${file}`);
    }
  });
};

copyConvertedFiles();

// Step 4: Copy scripts directory
console.log('\n📜 Copying utility scripts...');
const scriptsDir = path.join(SOURCE_DIR, 'scripts');
if (fs.existsSync(scriptsDir)) {
  const targetScriptsDir = path.join(TARGET_DIR, 'scripts');
  
  // Copy all files from scripts directory
  const scriptFiles = fs.readdirSync(scriptsDir);
  scriptFiles.forEach(file => {
    if (file !== 'convert-react-to-preact.js') { // Don't copy this script
      const sourceFile = path.join(scriptsDir, file);
      const targetFile = path.join(targetScriptsDir, file);
      
      if (fs.statSync(sourceFile).isFile()) {
        fs.copyFileSync(sourceFile, targetFile);
        console.log(`✅ Copied script: ${file}`);
      }
    }
  });
}

// Step 5: Create enhanced compatibility utilities
console.log('\n🔧 Creating enhanced compatibility utilities...');
const enhancedCompatUtil = `
// Enhanced Preact compatibility utilities
import { h, render } from 'preact';

// React compatibility
export const createElement = h;
export const Fragment = ({ children }) => children;

// React Router compatibility
export const useNavigate = () => {
  // Enhanced navigation implementation for Preact
  return (path, options = {}) => {
    if (options.replace) {
      window.history.replaceState(null, '', path);
    } else {
      window.history.pushState(null, '', path);
    }
    // Trigger router update
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
};

export const useParams = () => {
  // Enhanced params implementation for Preact
  const path = window.location.pathname;
  const params = {};
  
  // Simple parameter extraction (can be enhanced)
  const pathParts = path.split('/');
  // Add your parameter extraction logic here
  
  return params;
};

export const useLocation = () => {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash
  };
};

// Additional React compatibility
export const useState = (initial) => {
  const [state, setState] = useState(initial);
  return [state, setState];
};

export const useEffect = (effect, deps) => {
  useEffect(effect, deps);
};

export const useCallback = (callback, deps) => {
  return useCallback(callback, deps);
};

export const useMemo = (factory, deps) => {
  return useMemo(factory, deps);
};

// Export Preact's render function for compatibility
export { render };
`;

fs.writeFileSync(path.join(TARGET_DIR, 'src/preact-compat.js'), enhancedCompatUtil);
console.log('✅ Created enhanced Preact compatibility utilities');

// Step 6: Clean up temporary directory
console.log('\n🧹 Cleaning up temporary files...');
if (fs.existsSync(tempDir)) {
  fs.rmSync(tempDir, { recursive: true, force: true });
  console.log('✅ Cleaned up temporary files');
}

// Manual conversion fallback function
function runManualConversion() {
  console.log('🔄 Running manual conversion fallback...');
  
  // File conversion mappings for manual fallback
  const fileConversions = [
    {
      source: 'src/main.jsx',
      target: 'src/main.jsx',
      transform: (content) => {
        return content
          .replace(/from ['"]react['"]/g, "from 'preact'")
          .replace(/from ['"]react-dom\/client['"]/g, "from 'preact'")
          .replace(/ReactDOM\.createRoot/g, 'render')
          .replace(/\.render\(/g, '(')
          .replace(/import React from ['"]react['"]/g, "import { h } from 'preact'");
      }
    },
    {
      source: 'src/App.jsx',
      target: 'src/App.jsx',
      transform: (content) => {
        return content
          .replace(/import React from ['"]react['"]/g, "import { h } from 'preact'")
          .replace(/import \{ BrowserRouter, Routes, Route \} from ['"]react-router-dom['"]/g, "import Router from 'preact-router'")
          .replace(/import \{ Link \} from ['"]react-router-dom['"]/g, "import { Link } from 'preact-router/match'")
          .replace(/<BrowserRouter>/g, '<div>')
          .replace(/<\/BrowserRouter>/g, '</div>')
          .replace(/<Routes>/g, '<Router>')
          .replace(/<\/Routes>/g, '</Router>')
          .replace(/<Route path=/g, '<div path=')
          .replace(/\/>/g, '/>')
          .replace(/<\/Route>/g, '</div>');
      }
    },
    {
      source: 'src/index.css',
      target: 'src/index.css',
      transform: (content) => content // No transformation needed for CSS
    },
    {
      source: 'src/App.module.css',
      target: 'src/App.module.css',
      transform: (content) => content // No transformation needed for CSS
    }
  ];

  // Copy and transform files
  fileConversions.forEach(({ source, target, transform }) => {
    const sourcePath = path.join(SOURCE_DIR, source);
    const targetPath = path.join(TARGET_DIR, target);
    
    if (fs.existsSync(sourcePath)) {
      let content = fs.readFileSync(sourcePath, 'utf8');
      content = transform(content);
      
      // Ensure target directory exists
      const targetDir = path.dirname(targetPath);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      
      fs.writeFileSync(targetPath, content);
      console.log(`✅ Manually converted: ${source} → ${target}`);
    } else {
      console.log(`⚠️  Source file not found: ${sourcePath}`);
    }
  });
}

console.log('\n🎉 Conversion completed!');
console.log('\nNext steps:');
console.log('1. cd projects/preact');
console.log('2. npm install');
console.log('3. npm run dev');
console.log('4. Review and fix any remaining React-specific code');
console.log('5. Test the application');
console.log('\nBuild for different architectures:');
console.log('- npm run build:x86    # Build for x86');
console.log('- npm run build:arm64  # Build for ARM64');
console.log('- npm run build:all    # Build for both architectures');
console.log('\nAlternative conversion methods:');
console.log('- npm run convert:bye-react  # Use bye-react directly');
console.log('- npm run convert            # Use this enhanced script'); 