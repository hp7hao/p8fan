# @manxiangsu/webdata

Shared static data and assets for Manxiangsu multi-platform applications.

## Overview

This package provides centralized management of static data files, game collections, and assets that are shared across multiple Manxiangsu applications (web app, WeChat mini-app, etc.).

## Structure

```
packages/webdata/
├── public/                 # Public assets (served directly by web servers)
│   ├── pico8/
│   │   └── games/         # PICO-8 game files (.p8, .p8.png)
│   ├── src/
│   │   └── data/
│   │       └── pico8/
│   │           └── collections/  # XML game collection files
│   └── fonts/             # Web fonts
├── src/                   # Private data (for internal app use)
│   └── data/
│       ├── pico8/
│       │   └── manual/    # PICO-8 manual files
│       └── manxiangsu/    # Manxiangsu-specific data
├── scripts/               # Build and migration scripts
│   ├── migrate-static-files.js
│   └── build-data.js
├── index.js              # Package exports and utilities
└── package.json
```

## Usage

### Installation

```bash
npm install @manxiangsu/webdata
```

### Importing

```javascript
import webdata, { PATHS, COLLECTIONS, getCollectionUrl } from '@manxiangsu/webdata';

// Get collection URL for HTTP requests
const featuredUrl = getCollectionUrl('featured');
// Returns: "/src/data/pico8/collections/featured.xml"

// Access file paths
console.log(PATHS.PICO8_GAMES);
console.log(PATHS.PICO8_COLLECTIONS);
```

### Available Collections

- `explore.xml` - Exploration games
- `featured.xml` - Featured games (large collection)
- `go.xml` - PICO-8 GO specific games
- `highstars.xml` - Highly rated games
- `special.xml` - Special/modified games
- `workspace.xml` - Workspace/development games

## Scripts

### Migrate Static Files

Copies static files from the deps directory to the webdata package:

```bash
npm run migrate
```

### Build Data

Validates XML files and generates data indexes:

```bash
npm run build
```

### Clean

Removes generated files:

```bash
npm run clean
```

## Development

### Adding New Collections

1. Add XML files to `public/src/data/pico8/collections/`
2. Update the `COLLECTIONS` object in `index.js`
3. Run `npm run build` to validate

### Adding New Games

1. Copy game files to `public/pico8/games/`
2. Update collection XML files as needed
3. Run `npm run build` to update indexes

## Integration with Applications

### Web App (Vite)

Configure Vite to serve webdata assets:

```javascript
// vite.config.js
export default defineConfig({
  resolve: {
    alias: {
      '/pico8': path.resolve(__dirname, '../../packages/webdata/public/pico8'),
      '/src': path.resolve(__dirname, '../../packages/webdata/public/src'),
      '/fonts': path.resolve(__dirname, '../../packages/webdata/public/fonts')
    }
  }
});
```

### WeChat Mini-App

Copy necessary files during build process or configure build tools to include webdata assets.

## File Formats

### Game Collection XML

```xml
<gameList>
    <game>
        <path>./game.p8.png</path>
        <name>Game Name</name>
        <developer>Developer Name</developer>
        <rating>100</rating>
        <releasedate>2023-01-01 12:00:00</releasedate>
        <description>Game description</description>
        <genre>Action</genre>
        <thumbnail>./thumbnail.png</thumbnail>
    </game>
</gameList>
```

## License

MIT 