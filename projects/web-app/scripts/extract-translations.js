const fs = require('fs');
const path = require('path');

// Configuration
const SRC_DIR = './src';
const LOCALES_DIR = './src/locales';
const SUPPORTED_LANGUAGES = ['en_US', 'zh_CN'];

// Function to recursively find all .jsx and .js files
function findFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && !filePath.includes('node_modules') && !filePath.includes('locales')) {
      findFiles(filePath, fileList);
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Function to extract translation keys from file content
function extractKeysFromContent(content) {
  const keys = new Set();
  
  // Match t('key') and t("key") patterns
  const regex = /t\(['"`]([^'"`]+)['"`]\)/g;
  let match;
  
  while ((match = regex.exec(content)) !== null) {
    keys.add(match[1]);
  }
  
  return Array.from(keys);
}

// Function to create nested object from dot notation key
function setNestedKey(obj, key, value = '') {
  const keys = key.split('.');
  let current = obj;
  
  for (let i = 0; i < keys.length - 1; i++) {
    if (!current[keys[i]]) {
      current[keys[i]] = {};
    }
    current = current[keys[i]];
  }
  
  if (!current[keys[keys.length - 1]]) {
    current[keys[keys.length - 1]] = value;
  }
}

// Function to get all keys from nested object (with dot notation)
function getAllKeysFromObject(obj, prefix = '') {
  const keys = [];
  
  for (const key in obj) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    
    if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      keys.push(...getAllKeysFromObject(obj[key], fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  
  return keys;
}

// Function to remove empty parent objects
function cleanEmptyObjects(obj) {
  for (const key in obj) {
    if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      cleanEmptyObjects(obj[key]);
      
      // Remove if object is empty
      if (Object.keys(obj[key]).length === 0) {
        delete obj[key];
      }
    }
  }
}

// Function to load existing locale file
function loadLocaleFile(language) {
  const filePath = path.join(LOCALES_DIR, `${language}.json`);
  
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (error) {
      console.warn(`Warning: Could not parse ${filePath}, creating new file`);
      return {};
    }
  }
  
  return {};
}

// Function to save locale file
function saveLocaleFile(language, data) {
  const filePath = path.join(LOCALES_DIR, `${language}.json`);
  
  // Ensure locales directory exists
  if (!fs.existsSync(LOCALES_DIR)) {
    fs.mkdirSync(LOCALES_DIR, { recursive: true });
  }
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`✅ Updated ${filePath}`);
}

// Function to get value from nested object using dot notation
function getNestedValue(obj, key) {
  const keys = key.split('.');
  let current = obj;
  
  for (const k of keys) {
    if (current && typeof current === 'object' && current[k] !== undefined) {
      current = current[k];
    } else {
      return undefined;
    }
  }
  
  return current;
}

// Main extraction function
function extractTranslations() {
  console.log('🔍 Extracting translation keys from codebase...');
  
  // Find all source files
  const files = findFiles(SRC_DIR);
  console.log(`📁 Found ${files.length} files to scan`);
  
  // Extract all translation keys
  const allKeys = new Set();
  
  files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const keys = extractKeysFromContent(content);
    
    if (keys.length > 0) {
      console.log(`📝 ${file}: found ${keys.length} keys`);
      keys.forEach(key => allKeys.add(key));
    }
  });
  
  console.log(`🎯 Total unique keys found: ${allKeys.size}`);
  
  // Update each language file
  SUPPORTED_LANGUAGES.forEach(language => {
    console.log(`\n🌐 Processing ${language}...`);
    
    const existingData = loadLocaleFile(language);
    const existingKeys = getAllKeysFromObject(existingData);
    
    // Find keys to add and remove
    const keysToAdd = Array.from(allKeys).filter(key => !existingKeys.includes(key));
    const keysToRemove = existingKeys.filter(key => !allKeys.has(key));
    
    if (keysToAdd.length > 0) {
      console.log(`➕ Adding ${keysToAdd.length} new keys`);
      keysToAdd.forEach(key => console.log(`   + ${key}`));
    }
    
    if (keysToRemove.length > 0) {
      console.log(`🗑️  Removing ${keysToRemove.length} unused keys`);
      keysToRemove.forEach(key => console.log(`   - ${key}`));
    }
    
    if (keysToAdd.length === 0 && keysToRemove.length === 0) {
      console.log(`✨ No changes needed - all keys are in sync`);
    }
    
    // Build new data structure with only used keys
    const newData = {};
    
    // Add all current keys (preserving existing translations)
    Array.from(allKeys).forEach(key => {
      const existingValue = getNestedValue(existingData, key);
      setNestedKey(newData, key, existingValue || '');
    });
    
    // Clean up empty objects
    cleanEmptyObjects(newData);
    
    // Save updated file
    saveLocaleFile(language, newData);
  });
  
  console.log('\n✨ Translation extraction completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Review the updated locale files');
  console.log('2. Add translations for any empty string values');
  console.log('3. Test your application');
}

// Run the extraction
if (require.main === module) {
  extractTranslations();
}

module.exports = { extractTranslations }; 