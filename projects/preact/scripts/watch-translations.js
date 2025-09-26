const fs = require('fs');
const path = require('path');
const { extractTranslations } = require('./extract-translations');

// Configuration
const SRC_DIR = './src';
const DEBOUNCE_DELAY = 1000; // 1 second

let debounceTimer = null;

// ANSI color codes for better output
const colors = {
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Store original console.log
const originalConsoleLog = console.log;

// Function to log with prefix (always uses original console.log)
function log(message, color = colors.cyan) {
  originalConsoleLog(`${color}[i18n]${colors.reset} ${message}`);
}

// Override console.log for the extraction script
function patchConsoleForExtraction() {
  console.log = (...args) => {
    const message = args.join(' ');
    if (message.includes('🔍') || message.includes('📁') || message.includes('🎯') || 
        message.includes('🌐') || message.includes('✅') || message.includes('✨') ||
        message.includes('➕') || message.includes('🗑️')) {
      log(message, colors.green);
    } else if (message.includes('📝') || message.includes('   +') || message.includes('   -')) {
      log(`  ${message}`, colors.yellow);
    } else {
      log(message);
    }
  };
}

function restoreConsole() {
  console.log = originalConsoleLog;
}

// Function to watch for file changes
function watchTranslations() {
  log(`${colors.bold}Translation Watcher Started${colors.reset}`, colors.green);
  log(`📁 Monitoring: ${SRC_DIR}`);
  log(`💡 Auto-extracts translations when .jsx/.js files change`);
  log(`🔄 Running initial extraction...`);

  // Patch console for cleaner output
  patchConsoleForExtraction();

  // Initial extraction
  extractTranslations();
  
  // Restore console before continuing
  restoreConsole();
  log(`👀 Watching for file changes...`, colors.blue);

  // Watch for changes
  fs.watch(SRC_DIR, { recursive: true }, (eventType, filename) => {
    if (filename && (filename.endsWith('.jsx') || filename.endsWith('.js'))) {
      log(`📝 File changed: ${filename}`, colors.yellow);
      
      // Debounce multiple rapid changes
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
      
      debounceTimer = setTimeout(() => {
        log(`🔄 Extracting translations...`, colors.blue);
        
        // Patch console for extraction
        patchConsoleForExtraction();
        extractTranslations();
        restoreConsole();
        
        log(`✨ Extraction complete, watching for more changes...`, colors.green);
      }, DEBOUNCE_DELAY);
    }
  });
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  restoreConsole();
  log(`👋 Translation watcher stopped`, colors.yellow);
  process.exit(0);
});

process.on('SIGTERM', () => {
  restoreConsole();
  log(`👋 Translation watcher stopped`, colors.yellow);
  process.exit(0);
});

// Run the watcher
if (require.main === module) {
  watchTranslations();
} 