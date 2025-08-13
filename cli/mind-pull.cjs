#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const https = require('https');

class MindPuller {
  constructor() {
    this.registryUrl = 'https://crux-mindwiki.com/api'; // Future API endpoint
    this.localRegistry = './mind-registry.json';
  }

  async pullMind(mindName, options = {}) {
    try {
      console.log(`🧠 Pulling mind: ${mindName}`);
      
      // Check if we have a local registry
      const localMinds = this.loadLocalRegistry();
      
      if (localMinds[mindName]) {
        return this.installMind(mindName, localMinds[mindName], options);
      }

      // If not found locally, try to fetch from remote registry
      console.log('🌐 Fetching from remote registry...');
      const mindData = await this.fetchMindFromRemote(mindName);
      
      if (!mindData) {
        throw new Error(`Mind '${mindName}' not found in registry`);
      }

      return this.installMind(mindName, mindData, options);
    } catch (error) {
      console.error(`❌ Failed to pull mind '${mindName}':`, error.message);
      process.exit(1);
    }
  }

  async scanAndAdd(repoPath) {
    console.log(`🔍 Scanning repository for minds: ${repoPath}`);
    
    const minds = await this.scanRepositoryForMinds(repoPath);
    const registry = this.loadLocalRegistry();
    
    for (const mind of minds) {
      registry[mind.metadata.name] = mind;
      console.log(`✅ Added mind: ${mind.metadata.name}`);
    }
    
    this.saveLocalRegistry(registry);
    console.log(`📝 Updated local registry with ${minds.length} minds`);
  }

  async scanRepositoryForMinds(repoPath) {
    const minds = [];
    const mindFiles = this.findMindFiles(repoPath);
    
    for (const filePath of mindFiles) {
      try {
        const sourceCode = fs.readFileSync(filePath, 'utf8');
        const mind = this.parseMindFromSource(sourceCode, filePath);
        
        if (mind) {
          minds.push(mind);
        }
      } catch (error) {
        console.warn(`⚠️ Failed to parse ${filePath}:`, error.message);
      }
    }
    
    return minds;
  }

  findMindFiles(repoPath) {
    const files = [];
    
    const scanDir = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        
        if (entry.isDirectory() && !entry.name.includes('target') && !entry.name.includes('node_modules')) {
          scanDir(fullPath);
        } else if (entry.isFile() && entry.name.endsWith('.rs')) {
          // Check if this file contains a Mind implementation
          try {
            const content = fs.readFileSync(fullPath, 'utf8');
            // Look for Mind trait implementations with more flexible patterns
            if ((content.includes('impl') && content.includes('Mind') && 
                (content.includes('async fn run') || content.includes('async fn process'))) ||
                content.includes('Mind<') || content.includes('for ') && content.includes('Mind')) {
              files.push(fullPath);
            }
          } catch (error) {
            // Skip files we can't read
          }
        }
      }
    };
    
    scanDir(repoPath);
    return files;
  }

  parseMindFromSource(sourceCode, filePath) {
    // Extract struct name
    const structMatch = sourceCode.match(/(?:pub\s+)?struct\s+(\w+)/);
    if (!structMatch) return null;
    
    const name = structMatch[1];
    
    // Check if implements Mind trait with more flexible patterns
    const mindImplRegex = new RegExp(`impl.*Mind.*for\\s+${name}`, 's');
    const genericMindRegex = new RegExp(`impl<.*>\\s+Mind<.*>\\s+for\\s+${name}`, 's');
    if (!mindImplRegex.test(sourceCode) && !genericMindRegex.test(sourceCode)) return null;
    
    // Extract description from doc comments
    const docMatch = sourceCode.match(/\/\/\/\s*(.+?)(?:\n|$)/);
    const description = docMatch ? docMatch[1] : `${name} cognitive mind implementation`;
    
    // Determine manifold type
    const manifoldType = this.detectManifoldType(sourceCode, name);
    
    // Extract capabilities
    const capabilities = this.extractCapabilities(sourceCode);
    
    return {
      metadata: {
        name,
        description,
        manifoldType,
        capabilities,
        dependencies: ['crux-core', 'async-trait', 'tokio'],
        version: '1.0.0',
        tags: this.generateTags(filePath, capabilities, manifoldType),
        dateCreated: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        compatibility: {
          cruxVersion: '>=0.1.0',
          rustVersion: '>=1.70.0'
        }
      },
      sourceCode,
      filePath
    };
  }

  detectManifoldType(sourceCode, name) {
    const nameLower = name.toLowerCase();
    
    if (nameLower.includes('mobius') || sourceCode.includes('Möbius')) return 'Möbius Strip';
    if (nameLower.includes('klein')) return 'Klein Bottle';
    if (nameLower.includes('torus')) return 'Torus';
    if (nameLower.includes('sphere')) return 'Sphere';
    if (nameLower.includes('hyperbolic')) return 'Hyperbolic';
    if (nameLower.includes('riemann')) return 'Riemann Surface';
    if (nameLower.includes('projective')) return 'Projective Plane';
    if (nameLower.includes('symplectic')) return 'Symplectic';
    
    return 'Euclidean';
  }

  extractCapabilities(sourceCode) {
    const capabilities = [];
    
    if (sourceCode.includes('process')) capabilities.push('processing');
    if (sourceCode.includes('analyze')) capabilities.push('analysis');
    if (sourceCode.includes('generate')) capabilities.push('generation');
    if (sourceCode.includes('reason')) capabilities.push('reasoning');
    if (sourceCode.includes('search')) capabilities.push('search');
    if (sourceCode.includes('LLM') || sourceCode.includes('llm')) capabilities.push('llm-integration');
    
    return capabilities;
  }

  generateTags(filePath, capabilities, manifoldType) {
    const tags = [manifoldType.toLowerCase().replace(' ', '-')];
    tags.push(...capabilities);
    
    const fileName = path.basename(filePath).toLowerCase();
    if (fileName.includes('math')) tags.push('mathematics');
    if (fileName.includes('code')) tags.push('coding');
    if (fileName.includes('reason')) tags.push('reasoning');
    
    return tags;
  }

  installMind(mindName, mindData, options) {
    const outputDir = options.output || './src/minds';
    const format = options.format || 'rust';
    
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const fileName = format === 'rust' ? `${mindName.toLowerCase()}.rs` : `${mindName.toLowerCase()}.ts`;
    const filePath = path.join(outputDir, fileName);
    
    let code;
    if (format === 'rust') {
      code = this.generateRustCode(mindData);
    } else {
      code = this.generateTypescriptCode(mindData);
    }
    
    fs.writeFileSync(filePath, code);
    
    console.log(`✅ Mind '${mindName}' installed to ${filePath}`);
    console.log(`📦 Manifold Type: ${mindData.metadata.manifoldType}`);
    console.log(`🔧 Capabilities: ${mindData.metadata.capabilities.join(', ')}`);
    
    return filePath;
  }

  generateRustCode(mindData) {
    const { metadata, sourceCode } = mindData;
    
    return `// Generated Mind: ${metadata.name}
// Version: ${metadata.version}
// Generated from CRUX Mind Registry
// Manifold Type: ${metadata.manifoldType}

use async_trait::async_trait;
use crux_core::{Mind, Context, CruxResult};

${sourceCode}

// Auto-generated trait implementation
#[async_trait]
impl Mind for ${metadata.name} {
    async fn process(&self, context: &Context) -> CruxResult<String> {
        self.process_request(context).await
    }
    
    fn get_info(&self) -> String {
        format!("{} - {}", "${metadata.name}", "${metadata.description}")
    }
}`;
  }

  generateTypescriptCode(mindData) {
    const { metadata, sourceCode } = mindData;
    
    return `// Generated Mind: ${metadata.name}
// Version: ${metadata.version}
// Generated from CRUX Mind Registry
// Manifold Type: ${metadata.manifoldType}

import { Mind, Context, CruxResult } from '@crux/core';

${sourceCode}

export class ${metadata.name} implements Mind {
  async process(context: Context): Promise<CruxResult<string>> {
    return this.processRequest(context);
  }
  
  getInfo(): string {
    return \`${metadata.name} - ${metadata.description}\`;
  }
}`;
  }

  loadLocalRegistry() {
    if (fs.existsSync(this.localRegistry)) {
      return JSON.parse(fs.readFileSync(this.localRegistry, 'utf8'));
    }
    return {};
  }

  saveLocalRegistry(registry) {
    fs.writeFileSync(this.localRegistry, JSON.stringify(registry, null, 2));
  }

  async fetchMindFromRemote(mindName) {
    // This would make an HTTP request to the registry API
    // For now, return null to indicate not found
    return null;
  }

  listAvailableMinds() {
    const registry = this.loadLocalRegistry();
    const minds = Object.values(registry);
    
    console.log('\n🧠 Available Minds:\n');
    
    minds.forEach(mind => {
      console.log(`  ${mind.metadata.name} (${mind.metadata.manifoldType})`);
      console.log(`    ${mind.metadata.description}`);
      console.log(`    Capabilities: ${mind.metadata.capabilities.join(', ')}`);
      console.log('');
    });
    
    console.log(`Total: ${minds.length} minds available\n`);
  }
}

// CLI Interface
const args = process.argv.slice(2);
const command = args[0];

const puller = new MindPuller();

switch (command) {
  case 'pull':
    const mindName = args[1];
    const options = {};
    
    // Parse options
    for (let i = 2; i < args.length; i += 2) {
      if (args[i] === '--output') options.output = args[i + 1];
      if (args[i] === '--format') options.format = args[i + 1];
    }
    
    if (!mindName) {
      console.error('Usage: mind-pull pull <mind-name> [--output <dir>] [--format rust|typescript]');
      process.exit(1);
    }
    
    puller.pullMind(mindName, options);
    break;
    
  case 'scan':
    const repoPath = args[1] || '.';
    puller.scanAndAdd(repoPath);
    break;
    
  case 'list':
    puller.listAvailableMinds();
    break;
    
  default:
    console.log(`
🧠 CRUX Mind Registry CLI

Usage:
  mind-pull pull <mind-name> [options]     Pull and install a mind
  mind-pull scan [repo-path]              Scan repository for minds and add to registry
  mind-pull list                          List available minds

Options:
  --output <dir>                          Output directory (default: ./src/minds)
  --format <rust|typescript>              Output format (default: rust)

Examples:
  mind-pull pull ReasoningMind --output ./src/minds --format rust
  mind-pull scan /path/to/crux-core
  mind-pull list
`);
};