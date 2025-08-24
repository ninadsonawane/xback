import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { writeFileSync, copyFileSync, mkdirSync } from 'fs'
import { join } from 'path'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-html-files',
      writeBundle() {
        // Ensure dist directory exists
        mkdirSync('dist', { recursive: true })
        
        // Copy manifest.json
        copyFileSync('extension/manifest.json', 'dist/manifest.json')
        
        // Create popup.html
        const popupHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>xback</title>
  <style>
    body {
      width: 320px;
      min-height: 200px;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="assets/popup.js"></script>
</body>
</html>`
        writeFileSync('dist/popup.html', popupHtml)
        
        // Create options.html
        const optionsHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>xback - Settings</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f8f9fa;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="assets/options.js"></script>
</body>
</html>`
        writeFileSync('dist/options.html', optionsHtml)
      }
    }
  ],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        'service-worker': resolve(__dirname, 'extension/service-worker.ts'),
        'content': resolve(__dirname, 'extension/content.ts'),
        'popup': resolve(__dirname, 'extension/popup/popup.tsx'),
        'options': resolve(__dirname, 'extension/options/options.tsx'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'service-worker') {
            return 'service-worker.js'
          }
          if (chunkInfo.name === 'content') {
            return 'assets/content.js'
          }
          if (chunkInfo.name === 'popup') {
            return 'assets/popup.js'
          }
          if (chunkInfo.name === 'options') {
            return 'assets/options.js'
          }
          return 'assets/[name].js'
        },
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]'
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './extension')
    }
  }
}) 