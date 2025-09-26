/**
 * @manxiangsu/webdata - Shared static data and assets
 * 
 * This package provides shared static data and assets for Manxiangsu multi-platform applications.
 * It includes PICO-8 game collections, manual files, and other static resources.
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Export package root directory
export const WEBDATA_ROOT = __dirname;

// Export common paths
export const PATHS = {
  // Public assets (served directly by web servers)
  PUBLIC_ROOT: join(__dirname, 'public'),
  PICO8_GAMES: join(__dirname, 'public/pico8/games'),
  PICO8_COLLECTIONS: join(__dirname, 'public/pico8/collections'),
  PICO8_MANUAL: join(__dirname, 'public/pico8/manual'),
  MANXIANGSU_DATA: join(__dirname, 'public/manxiangsu'),
  
  // Scripts
  SCRIPTS: join(__dirname, 'scripts')
};

// Export collection file names
export const COLLECTIONS = {
  EXPLORE: 'explore.xml',
  FEATURED: 'featured.xml',
  GO: 'go.xml',
  HIGHSTARS: 'highstars.xml',
  SPECIAL: 'special.xml',
  WORKSPACE: 'workspace.xml'
};

// Utility function to get collection file path
export function getCollectionPath(collectionName) {
  const fileName = COLLECTIONS[collectionName.toUpperCase()];
  if (!fileName) {
    throw new Error(`Unknown collection: ${collectionName}`);
  }
  return join(PATHS.PICO8_COLLECTIONS, fileName);
}

// Utility function to get public URL for a collection
export function getCollectionUrl(collectionName) {
  const fileName = COLLECTIONS[collectionName.toUpperCase()];
  if (!fileName) {
    throw new Error(`Unknown collection: ${collectionName}`);
  }
  return `/data/pico8/collections/${fileName}`;
}

// Export package info
export const PACKAGE_INFO = {
  name: '@manxiangsu/webdata',
  version: '1.0.0',
  description: 'Shared static data and assets for Manxiangsu multi-platform applications'
};

export default {
  WEBDATA_ROOT,
  PATHS,
  COLLECTIONS,
  getCollectionPath,
  getCollectionUrl,
  PACKAGE_INFO
}; 