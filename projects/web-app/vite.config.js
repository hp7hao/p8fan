import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  base: './', // Use relative paths for Electron compatibility
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Bind to all network interfaces
    port: 5173,
    fs: {
      // Allow serving files from webdata package
      allow: ['..', '../..']
    }
  },
  publicDir: path.resolve(__dirname, '../../packages/webdata/public'), // Serve static files from webdata package
  assetsInclude: ['**/*.md', '**/*.xml', '**/*.p8', '**/*.p8.png'] // Include various asset types
});
