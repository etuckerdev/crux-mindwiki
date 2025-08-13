#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Read the CLI registry
const registryPath = './mind-registry.json';
const outputPath = './public/mind-registry.json';

try {
  if (!fs.existsSync(registryPath)) {
    console.error('❌ Registry file not found. Run: npm run mind:scan first');
    process.exit(1);
  }

  const registryData = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  
  // Ensure public directory exists
  if (!fs.existsSync('./public')) {
    fs.mkdirSync('./public');
  }
  
  // Copy registry to public folder for the web app
  fs.writeFileSync(outputPath, JSON.stringify(registryData, null, 2));
  
  console.log(`✅ Synced ${Object.keys(registryData).length} minds to web interface`);
  console.log(`📁 Registry copied to: ${outputPath}`);
  
} catch (error) {
  console.error('❌ Failed to sync registry:', error.message);
  process.exit(1);
}