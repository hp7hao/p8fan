import { useState, useEffect } from 'react';

// Game collection structure
const COLLECTION_FILES = {
  explore: 'pico8/collections/explore.xml',
  featured: 'pico8/collections/featured.xml',
  go: 'pico8/collections/go.xml',
  highstars: 'pico8/collections/highstars.xml',
  special: 'pico8/collections/special.xml',
  workspace: 'pico8/collections/workspace.xml'
};

// Parse XML string to JavaScript object
const parseXML = (xmlString) => {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
  
  // Check for parsing errors
  const parserError = xmlDoc.querySelector('parsererror');
  if (parserError) {
    console.error('XML parsing error:', parserError.textContent);
    throw new Error(`XML parsing error: ${parserError.textContent}`);
  }
  
  const games = [];
  const gameElements = xmlDoc.querySelectorAll('game');
  
  console.log(`🔍 Found ${gameElements.length} game elements in XML`);
  
  gameElements.forEach((gameElement, index) => {
    const game = {
      path: gameElement.querySelector('path')?.textContent?.trim() || '',
      name: gameElement.querySelector('name')?.textContent?.trim() || '',
      rating: parseInt(gameElement.querySelector('rating')?.textContent?.trim() || '0', 10),
      releasedate: gameElement.querySelector('releasedate')?.textContent?.trim() || null,
      developer: gameElement.querySelector('developer')?.textContent?.trim() || null,
      thumbnail: gameElement.querySelector('thumbnail')?.textContent?.trim() || null,
      description: gameElement.querySelector('description')?.textContent?.trim() || null,
      genre: gameElement.querySelector('genre')?.textContent?.trim() || null,
      players: gameElement.querySelector('players')?.textContent?.trim() || null,
    };
    
    // Debug first few games
    if (index < 3) {
      console.log(`🎮 Game ${index + 1}:`, {
        path: game.path,
        name: game.name,
        rating: game.rating
      });
    }
    
    // Clean up path - XML paths start with ./ but games are in public/pico8/games/
    if (game.path.startsWith('./')) {
      game.path = game.path.substring(2);
    }
    
    // Generate full game URL - all games are served from public/pico8/games/
    game.url = `/pico8/games/${game.path}`;
    
    // Generate thumbnail URL if thumbnail exists
    if (game.thumbnail) {
      // Clean up thumbnail path
      if (game.thumbnail.startsWith('./')) {
        game.thumbnail = game.thumbnail.substring(2);
      }
      // Thumbnails are also in the public/pico8/games/ directory
      game.thumbnailUrl = `/pico8/games/${game.thumbnail}`;
    }
    
    games.push(game);
  });
  
  console.log(`✅ Parsed ${games.length} games successfully`);
  return games;
};

// Load and parse a single XML file
const loadCollection = async (filePath) => {
  console.log(`📁 Loading collection: ${filePath}`);
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load ${filePath}: ${response.status} ${response.statusText}`);
    }
    
    const xmlString = await response.text();
    console.log(`📄 XML file loaded, length: ${xmlString.length} characters`);
    
    const games = parseXML(xmlString);
    console.log(`🎯 Collection ${filePath} loaded with ${games.length} games`);
    return games;
  } catch (error) {
    console.error(`Error loading collection ${filePath}:`, error);
    return [];
  }
};

// Custom hook for managing game collections
export const useGameCollections = () => {
  const [collections, setCollections] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadAllCollections = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const collectionPromises = Object.entries(COLLECTION_FILES).map(
          async ([key, filePath]) => {
            const games = await loadCollection(filePath);
            return [key, games];
          }
        );
        
        const results = await Promise.all(collectionPromises);
        const collectionsData = Object.fromEntries(results);
        
        setCollections(collectionsData);
        console.log('🎮 Game collections loaded successfully:', 
          Object.entries(collectionsData).map(([key, games]) => `${key}: ${games.length} games`).join(', ')
        );
      } catch (err) {
        setError(err.message);
        console.error('Failed to load game collections:', err);
      } finally {
        setLoading(false);
      }
    };

    loadAllCollections();
  }, []);

  // Helper functions
  const getCollection = (collectionName) => {
    return collections[collectionName] || [];
  };

  const getAllGames = () => {
    return Object.values(collections).flat();
  };

  const findGameByPath = (path) => {
    const allGames = getAllGames();
    return allGames.find(game => game.path === path || game.url.endsWith(path));
  };

  const getGamesByDeveloper = (developer) => {
    const allGames = getAllGames();
    return allGames.filter(game => 
      game.developer && game.developer.toLowerCase().includes(developer.toLowerCase())
    );
  };

  const getTopRatedGames = (limit = 10) => {
    const allGames = getAllGames();
    return allGames
      .filter(game => game.rating > 0)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit);
  };

  const searchGames = (query) => {
    if (!query.trim()) return [];
    
    const allGames = getAllGames();
    const searchTerm = query.toLowerCase();
    
    return allGames.filter(game => 
      game.name.toLowerCase().includes(searchTerm) ||
      (game.developer && game.developer.toLowerCase().includes(searchTerm)) ||
      (game.genre && game.genre.toLowerCase().includes(searchTerm))
    );
  };

  const getCollectionNames = () => {
    return Object.keys(collections);
  };

  const getCollectionStats = () => {
    return Object.entries(collections).map(([name, games]) => ({
      name,
      count: games.length,
      topRated: games.filter(game => game.rating > 100).length,
      hasReleaseDate: games.filter(game => game.releasedate).length
    }));
  };

  return {
    collections,
    loading,
    error,
    // Helper functions
    getCollection,
    getAllGames,
    findGameByPath,
    getGamesByDeveloper,
    getTopRatedGames,
    searchGames,
    getCollectionNames,
    getCollectionStats
  };
}; 