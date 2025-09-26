const fs = require('fs');
const path = require('path');

/**
 * Build script for @manxiangsu/webdata package
 * 
 * This script processes and validates the static data files,
 * generates indexes, and prepares the data for distribution.
 */

// Validate XML files
function validateXMLFiles() {
  console.log('🔍 Validating XML collection files...');
  
  const collectionsDir = 'public/src/data/pico8/collections';
  
  if (!fs.existsSync(collectionsDir)) {
    console.warn(`⚠️  Collections directory not found: ${collectionsDir}`);
    return false;
  }
  
  const xmlFiles = fs.readdirSync(collectionsDir).filter(file => file.endsWith('.xml'));
  let validCount = 0;
  
  xmlFiles.forEach(file => {
    const filePath = path.join(collectionsDir, file);
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Basic XML validation
      if (!content.includes('<gameList>') || !content.includes('</gameList>')) {
        throw new Error('Invalid XML structure');
      }
      
      // Count games
      const gameMatches = content.match(/<game>/g);
      const gameCount = gameMatches ? gameMatches.length : 0;
      
      console.log(`✅ ${file}: ${gameCount} games`);
      validCount++;
    } catch (error) {
      console.error(`❌ ${file}: ${error.message}`);
    }
  });
  
  console.log(`📊 Validated ${validCount}/${xmlFiles.length} XML files`);
  return validCount === xmlFiles.length;
}

// Generate data index
function generateDataIndex() {
  console.log('📋 Generating data index...');
  
  const index = {
    version: '1.0.0',
    lastBuilt: new Date().toISOString(),
    collections: {},
    games: {},
    manual: {},
    posts: {}
  };
  
  // Index collections
  const collectionsDir = 'public/src/data/pico8/collections';
  if (fs.existsSync(collectionsDir)) {
    const xmlFiles = fs.readdirSync(collectionsDir).filter(file => file.endsWith('.xml'));
    
    xmlFiles.forEach(file => {
      const collectionName = path.basename(file, '.xml');
      const filePath = path.join(collectionsDir, file);
      const stats = fs.statSync(filePath);
      
      index.collections[collectionName] = {
        file: file,
        url: `/src/data/pico8/collections/${file}`,
        size: stats.size,
        lastModified: stats.mtime.toISOString()
      };
    });
  }
  
  // Index games directory
  const gamesDir = 'public/pico8/games';
  if (fs.existsSync(gamesDir)) {
    const gameFiles = fs.readdirSync(gamesDir).filter(file => 
      file.endsWith('.p8.png') || file.endsWith('.p8')
    );
    
    index.games.totalCount = gameFiles.length;
    index.games.directory = '/pico8/games/';
    index.games.lastScanned = new Date().toISOString();
  }
  
  // Index manual
  const manualDir = 'src/data/pico8/manual';
  if (fs.existsSync(manualDir)) {
    const manualFiles = fs.readdirSync(manualDir);
    
    manualFiles.forEach(file => {
      const filePath = path.join(manualDir, file);
      const stats = fs.statSync(filePath);
      
      index.manual[file] = {
        size: stats.size,
        lastModified: stats.mtime.toISOString()
      };
    });
  }
  
  // Index posts
  const postsIndexPath = 'src/data/manxiangsu/index.json';
  if (fs.existsSync(postsIndexPath)) {
    try {
      const postsIndex = JSON.parse(fs.readFileSync(postsIndexPath, 'utf8'));
      index.posts = postsIndex;
    } catch (error) {
      console.warn(`⚠️  Failed to read posts index: ${error.message}`);
    }
  }
  
  // Write index file
  const indexPath = 'data-index.json';
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 2), 'utf8');
  
  console.log(`✅ Generated data index: ${indexPath}`);
  console.log(`📊 Index contains:`);
  console.log(`   - ${Object.keys(index.collections).length} collections`);
  console.log(`   - ${index.games.totalCount || 0} games`);
  console.log(`   - ${Object.keys(index.manual).length} manual files`);
  console.log(`   - ${index.posts.totalPosts || 0} posts`);
  
  return true;
}

// Main build function
async function buildData() {
  console.log('🚀 Building @manxiangsu/webdata...\n');
  
  try {
    // Validate XML files
    const xmlValid = validateXMLFiles();
    
    // Generate data index
    const indexGenerated = generateDataIndex();
    
    if (xmlValid && indexGenerated) {
      console.log('\n🎉 Build completed successfully!');
    } else {
      console.log('\n⚠️  Build completed with warnings');
    }
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  buildData();
}

module.exports = { buildData }; 