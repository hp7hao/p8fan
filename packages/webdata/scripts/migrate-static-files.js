import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration - easily modifiable
const CONFIG = {
  // Task 1: Copy pico8pickups carts (public - need to be served directly)
  pico8pickups: {
    source: path.resolve(__dirname, '../../../deps/pico8pickups/data/carts'),
    target: path.resolve(__dirname, '../public/pico8/games')
  },
  
  // Task 2: Copy picovibe release folders (public - need to be served directly)
  picovibe: {
    source: path.resolve(__dirname, '../../../deps/picovibe/carts/pico8pixelbomb'),
    target: path.resolve(__dirname, '../public/pico8/games')
  },
  
  // Task 3: Copy zh_CN manual files (private - only for app internal use)
  manual: {
    source: path.resolve(__dirname, '../../../deps/picovibe/docs/pico8manual/sections'),
    target: path.resolve(__dirname, '../public/pico8/manual')
  },
  
  // Task 4: Copy XML game list files (public - need to be served directly for HTTP access)
  collections: {
    source: path.resolve(__dirname, '../../../deps/pico8pickups/data/collections/zh_CN'),
    target: path.resolve(__dirname, '../public/pico8/collections')
  },
  
  // Task 5: Copy manxiangsu folder and generate posts index
  manxiangsu: {
    source: path.resolve(__dirname, '../../../deps/picovibe/carts/manxiangsu'),
    target: path.resolve(__dirname, '../public/manxiangsu')
  },
  
  // Task 6: Copy 3x7 font file (public - need to be served directly)
  fonts: {
    source: path.resolve(__dirname, '../../../deps/picovibe/tools/resources/fonts/3x7-font.ttf'),
    target: path.resolve(__dirname, '../public/3x7-font.ttf')
  }
};

// Utility functions
function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 Created directory: ${dirPath}`);
  }
}

function copyFile(source, target) {
  try {
    const targetDir = path.dirname(target);
    ensureDirectoryExists(targetDir);
    
    fs.copyFileSync(source, target);
    console.log(`✅ Copied: ${source} → ${target}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to copy ${source} → ${target}:`, error.message);
    return false;
  }
}

function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) {
    console.warn(`⚠️  Directory not found: ${dirPath}`);
    return arrayOfFiles;
  }
  
  const files = fs.readdirSync(dirPath);
  
  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  });
  
  return arrayOfFiles;
}

// Task 1: Copy all files from pico8pickups/data/carts to public/pico8/games
function migratePico8PickupsCarts() {
  console.log('\n🎮 Task 1: Migrating pico8pickups carts...');
  
  const sourceDir = CONFIG.pico8pickups.source;
  const targetDir = CONFIG.pico8pickups.target;
  
  if (!fs.existsSync(sourceDir)) {
    console.warn(`⚠️  Source directory not found: ${sourceDir}`);
    return;
  }
  
  ensureDirectoryExists(targetDir);
  
  const files = getAllFiles(sourceDir);
  let copiedCount = 0;
  
  files.forEach(file => {
    const relativePath = path.relative(sourceDir, file);
    const targetPath = path.join(targetDir, relativePath);
    
    if (copyFile(file, targetPath)) {
      copiedCount++;
    }
  });
  
  console.log(`📊 Task 1 completed: ${copiedCount} files copied from pico8pickups`);
}

// Task 2: Find all 'release' folders in picovibe and copy their contents
function migratePickovibeReleases() {
  console.log('\n🚀 Task 2: Migrating picovibe release folders...');
  
  const sourceDir = CONFIG.picovibe.source;
  const targetDir = CONFIG.picovibe.target;
  
  if (!fs.existsSync(sourceDir)) {
    console.warn(`⚠️  Source directory not found: ${sourceDir}`);
    return;
  }
  
  ensureDirectoryExists(targetDir);
  
  function findReleaseFolders(dir, releaseFolders = []) {
    if (!fs.existsSync(dir)) return releaseFolders;
    
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
      const itemPath = path.join(dir, item);
      if (fs.statSync(itemPath).isDirectory()) {
        if (item === 'release') {
          releaseFolders.push(itemPath);
        } else {
          findReleaseFolders(itemPath, releaseFolders);
        }
      }
    });
    
    return releaseFolders;
  }
  
  const releaseFolders = findReleaseFolders(sourceDir);
  console.log(`📂 Found ${releaseFolders.length} release folders`);
  
  let copiedCount = 0;
  
  releaseFolders.forEach(releaseFolder => {
    console.log(`📦 Processing release folder: ${releaseFolder}`);
    
    const files = getAllFiles(releaseFolder);
    
    files.forEach(file => {
      const fileName = path.basename(file);
      const targetPath = path.join(targetDir, fileName);
      
      if (copyFile(file, targetPath)) {
        copiedCount++;
      }
    });
  });
  
  console.log(`📊 Task 2 completed: ${copiedCount} files copied from release folders`);
}

// Task 3: Copy all files with zh_CN in filename from manual sections and merge them
function migrateManualFiles() {
  console.log('\n📖 Task 3: Migrating and merging zh_CN manual files...');
  
  const sourceDir = CONFIG.manual.source;
  const targetDir = CONFIG.manual.target;
  
  if (!fs.existsSync(sourceDir)) {
    console.warn(`⚠️  Source directory not found: ${sourceDir}`);
    return;
  }
  
  ensureDirectoryExists(targetDir);
  
  const files = getAllFiles(sourceDir);
  const zhCNFiles = [];
  
  // Collect all zh_CN files
  files.forEach(file => {
    const fileName = path.basename(file);
    
    // Check if filename contains zh_CN
    if (fileName.includes('zh_CN')) {
      zhCNFiles.push({
        path: file,
        name: fileName
      });
    }
  });
  
  if (zhCNFiles.length === 0) {
    console.warn('⚠️  No zh_CN manual files found');
    return;
  }
  
  console.log(`📄 Found ${zhCNFiles.length} zh_CN manual files to merge`);
  
  // Sort files by name for consistent ordering
  zhCNFiles.sort((a, b) => a.name.localeCompare(b.name));
  
  let mergedContent = '';
  let processedCount = 0;
  
  // Read and merge all files
  zhCNFiles.forEach(({ path: filePath, name }) => {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Add a header for each section
      mergedContent += `\n<!-- ========== ${name} ========== -->\n\n`;
      mergedContent += content;
      mergedContent += '\n\n';
      
      console.log(`✅ Merged: ${name}`);
      processedCount++;
    } catch (error) {
      console.error(`❌ Failed to read ${filePath}:`, error.message);
    }
  });
  
  // Write the merged content to a single file
  const mergedFilePath = path.join(targetDir, 'pico8_manual_zh_CN.md');
  
  try {
    // Add a header to the merged file
    const header = `# PICO-8 Manual (中文版)\n\n本文档由 ${zhCNFiles.length} 个手册文件合并而成。\n\n`;
    const finalContent = header + mergedContent;
    
    fs.writeFileSync(mergedFilePath, finalContent, 'utf8');
    console.log(`✅ Created merged manual: ${mergedFilePath}`);
    
    console.log(`📊 Task 3 completed: ${processedCount} files merged into 1 manual file`);
  } catch (error) {
    console.error(`❌ Failed to write merged file:`, error.message);
  }
}

// Task 4: Copy XML game list files from collections
function migrateCollectionFiles() {
  console.log('\n📋 Task 4: Migrating XML collection files...');
  
  const sourceDir = CONFIG.collections.source;
  const targetDir = CONFIG.collections.target;
  
  if (!fs.existsSync(sourceDir)) {
    console.warn(`⚠️  Source directory not found: ${sourceDir}`);
    return;
  }
  
  ensureDirectoryExists(targetDir);
  
  const files = getAllFiles(sourceDir);
  let copiedCount = 0;
  
  files.forEach(file => {
    const fileName = path.basename(file);
    const targetPath = path.join(targetDir, fileName);
    
    if (copyFile(file, targetPath)) {
      copiedCount++;
    }
  });
  
  console.log(`📊 Task 4 completed: ${copiedCount} XML collection files copied`);
}


// Task 5: Copy manxiangsu folder and generate posts index
function migrateManxiangsuFiles() {
  console.log('\n📋 Task 5: Migrating manxiangsu folder and generating posts index...');
  
  const sourceDir = CONFIG.manxiangsu.source;
  const targetDir = CONFIG.manxiangsu.target;
  
  if (!fs.existsSync(sourceDir)) {
    console.warn(`⚠️  Source directory not found: ${sourceDir}`);
    return;
  }
  
  ensureDirectoryExists(targetDir);
  
  // Copy all files maintaining directory structure
  const files = getAllFiles(sourceDir);
  let copiedCount = 0;
  
  files.forEach(file => {
    const relativePath = path.relative(sourceDir, file);
    const targetPath = path.join(targetDir, relativePath);
    
    if (copyFile(file, targetPath)) {
      copiedCount++;
    }
  });
  
  console.log(`📁 Copied ${copiedCount} files from manxiangsu folder`);
  
  // Generate posts index by traversing the posts directory
  const postsDir = path.join(targetDir, 'posts');
  
  if (fs.existsSync(postsDir)) {
    try {
      const postDirectories = [];
      const items = fs.readdirSync(postsDir);
      
      items.forEach(item => {
        const itemPath = path.join(postsDir, item);
        if (fs.statSync(itemPath).isDirectory()) {
          // Check if it's a valid post directory (contains post.json)
          const postJsonPath = path.join(itemPath, 'post.json');
          if (fs.existsSync(postJsonPath)) {
            postDirectories.push(item);
            console.log(`📝 Found post directory: ${item}`);
          }
        }
      });
      
      // Sort directories for consistent ordering
      postDirectories.sort();
      
      // Generate index.json
      const indexData = {
        posts: postDirectories,
        lastUpdated: new Date().toISOString().split('T')[0],
        version: "1.0.0",
        totalPosts: postDirectories.length
      };
      
      const indexPath = path.join(targetDir, 'index.json');
      fs.writeFileSync(indexPath, JSON.stringify(indexData, null, 2), 'utf8');
      
      console.log(`📋 Generated posts index: ${indexPath}`);
      console.log(`📊 Found ${postDirectories.length} post directories: ${postDirectories.join(', ')}`);
      
    } catch (error) {
      console.error(`❌ Failed to generate posts index:`, error.message);
    }
  } else {
    console.warn(`⚠️  Posts directory not found: ${postsDir}`);
  }
  
  console.log(`📊 Task 5 completed: ${copiedCount} files copied, posts index generated`);
}

// Task 6: Copy 3x7 font file
function migrateFonts() {
  console.log('\n🖼️ Task 6: Migrating 3x7 font file...');
  
  const sourceFile = CONFIG.fonts.source;
  const targetFile = CONFIG.fonts.target;
  
  if (!fs.existsSync(sourceFile)) {
    console.warn(`⚠️  Source font file not found: ${sourceFile}`);
    return;
  }
  
  ensureDirectoryExists(path.dirname(targetFile));
  
  if (copyFile(sourceFile, targetFile)) {
    console.log(`📊 Task 6 completed: 3x7 font file copied to public folder`);
  }
}

// Main function to run all migrations
async function migrateAllFiles() {
  console.log('🚀 Starting migration...\n');
  
  try {
    // Migrate pico8pickups files
    migratePico8PickupsCarts();
    
    // Migrate picovibe release folders
    migratePickovibeReleases();
    
    // Migrate and merge zh_CN manual files
    migrateManualFiles();
    
    // Migrate XML collection files
    migrateCollectionFiles();
    
    // Migrate manxiangsu files
    migrateManxiangsuFiles();

    // Migrate fonts
    migrateFonts();
    
    console.log('\n🎉 All migrations completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  migrateAllFiles();
}

export { migrateAllFiles }; 