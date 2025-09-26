import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const targetArch = process.env.TARGET_ARCH || 'x86';
  
  return {
    base: './', // Use relative paths for Electron compatibility
    plugins: [preact()],
    server: {
      host: '0.0.0.0', // Bind to all network interfaces
      port: 5174, // Different port from React app
      fs: {
        // Allow serving files from webdata package
        allow: ['..', '../..']
      }
    },
    publicDir: path.resolve(__dirname, '../../packages/webdata/public'), // Serve static files from webdata package
    assetsInclude: ['**/*.md', '**/*.xml', '**/*.p8', '**/*.p8.png'], // Include various asset types
    build: {
      outDir: `dist-${targetArch}`,
      rollupOptions: {
        output: {
          // Architecture-specific naming
          entryFileNames: `assets/[name]-${targetArch}.js`,
          chunkFileNames: `assets/[name]-${targetArch}.js`,
          assetFileNames: `assets/[name]-${targetArch}.[ext]`
        }
      }
    },
    define: {
      // Define target architecture for runtime use
      __TARGET_ARCH__: JSON.stringify(targetArch)
    }
  };
}); 