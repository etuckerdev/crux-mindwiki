#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class CruxMindWikiMCP {
  constructor() {
    this.server = new Server(
      {
        name: 'crux-mindwiki',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.mindRegistry = null;
    this.setupToolHandlers();
  }

  async loadRegistry() {
    if (this.mindRegistry) return this.mindRegistry;
    
    try {
      const registryPath = path.join(__dirname, '..', 'mind-registry.json');
      const data = await fs.readFile(registryPath, 'utf8');
      this.mindRegistry = JSON.parse(data);
      return this.mindRegistry;
    } catch (error) {
      throw new Error(`Failed to load mind registry: ${error.message}`);
    }
  }

  setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'list_minds',
            description: 'List all available minds in the CRUX registry with their basic metadata',
            inputSchema: {
              type: 'object',
              properties: {
                manifold_type: {
                  type: 'string',
                  description: 'Filter by manifold type (e.g., "Möbius Strip", "Klein Bottle", "Torus")',
                },
                capability: {
                  type: 'string',
                  description: 'Filter by capability (e.g., "reasoning", "analysis", "generation")',
                },
                limit: {
                  type: 'number',
                  description: 'Maximum number of minds to return (default: 50)',
                },
              },
            },
          },
          {
            name: 'get_mind_details',
            description: 'Get detailed information about a specific mind including source code and capabilities',
            inputSchema: {
              type: 'object',
              properties: {
                mind_id: {
                  type: 'string',
                  description: 'The ID of the mind to retrieve (e.g., "ArchitectureMind")',
                },
              },
              required: ['mind_id'],
            },
          },
          {
            name: 'search_minds',
            description: 'Search minds by description, capabilities, or manifold type using fuzzy matching',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: 'Search query (searches name, description, and capabilities)',
                },
                manifold_types: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Array of manifold types to filter by',
                },
                capabilities: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Array of capabilities that must be present',
                },
              },
              required: ['query'],
            },
          },
          {
            name: 'get_manifold_analysis',
            description: 'Get analysis of minds grouped by manifold type with statistics',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
          {
            name: 'generate_mind_page_data',
            description: 'Generate auto-generated page content for a specific mind',
            inputSchema: {
              type: 'object',
              properties: {
                mind_id: {
                  type: 'string',
                  description: 'The ID of the mind to generate page data for',
                },
              },
              required: ['mind_id'],
            },
          },
          {
            name: 'get_mind_code_snippet',
            description: 'Extract and return the main implementation code snippet for a mind',
            inputSchema: {
              type: 'object',
              properties: {
                mind_id: {
                  type: 'string',
                  description: 'The ID of the mind to get code for',
                },
                max_length: {
                  type: 'number',
                  description: 'Maximum length of code snippet (default: 500)',
                },
              },
              required: ['mind_id'],
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'list_minds':
            return await this.listMinds(args);
          case 'get_mind_details':
            return await this.getMindDetails(args);
          case 'search_minds':
            return await this.searchMinds(args);
          case 'get_manifold_analysis':
            return await this.getManifoldAnalysis(args);
          case 'generate_mind_page_data':
            return await this.generateMindPageData(args);
          case 'get_mind_code_snippet':
            return await this.getMindCodeSnippet(args);
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async listMinds(args = {}) {
    const registry = await this.loadRegistry();
    const { manifold_type, capability, limit = 50 } = args;

    let minds = Object.entries(registry).map(([id, data]) => ({
      id,
      name: data.metadata?.name || id,
      description: data.metadata?.description || 'No description',
      manifoldType: data.metadata?.manifoldType || 'Unknown',
      capabilities: data.metadata?.capabilities || [],
      tags: data.metadata?.tags || [],
    }));

    // Apply filters
    if (manifold_type) {
      minds = minds.filter(mind => mind.manifoldType === manifold_type);
    }

    if (capability) {
      minds = minds.filter(mind => mind.capabilities.includes(capability));
    }

    // Limit results
    minds = minds.slice(0, limit);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            total: minds.length,
            minds: minds.map(({ id, name, description, manifoldType, capabilities }) => ({
              id,
              name,
              description,
              manifoldType,
              capabilities,
            })),
          }, null, 2),
        },
      ],
    };
  }

  async getMindDetails(args) {
    const registry = await this.loadRegistry();
    const { mind_id } = args;

    const mindData = registry[mind_id];
    if (!mindData) {
      throw new Error(`Mind with ID "${mind_id}" not found`);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            id: mind_id,
            metadata: mindData.metadata,
            sourceCode: mindData.sourceCode?.substring(0, 2000) + (mindData.sourceCode?.length > 2000 ? '...' : ''),
            filePath: mindData.filePath,
            tests: mindData.tests,
            documentation: mindData.documentation,
            examples: mindData.examples,
          }, null, 2),
        },
      ],
    };
  }

  async searchMinds(args) {
    const registry = await this.loadRegistry();
    const { query, manifold_types, capabilities } = args;

    const queryLower = query.toLowerCase();
    let results = [];

    for (const [id, data] of Object.entries(registry)) {
      const metadata = data.metadata || {};
      const name = metadata.name || id;
      const description = metadata.description || '';
      const mindCapabilities = metadata.capabilities || [];
      const manifoldType = metadata.manifoldType || '';

      // Text matching
      const matchesQuery = 
        name.toLowerCase().includes(queryLower) ||
        description.toLowerCase().includes(queryLower) ||
        mindCapabilities.some(cap => cap.toLowerCase().includes(queryLower)) ||
        manifoldType.toLowerCase().includes(queryLower);

      if (!matchesQuery) continue;

      // Manifold type filter
      if (manifold_types && manifold_types.length > 0) {
        if (!manifold_types.includes(manifoldType)) continue;
      }

      // Capabilities filter
      if (capabilities && capabilities.length > 0) {
        const hasAllCapabilities = capabilities.every(cap => 
          mindCapabilities.includes(cap)
        );
        if (!hasAllCapabilities) continue;
      }

      results.push({
        id,
        name,
        description,
        manifoldType,
        capabilities: mindCapabilities,
        relevanceScore: this.calculateRelevance(queryLower, name, description, mindCapabilities),
      });
    }

    // Sort by relevance
    results.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            query,
            total: results.length,
            results: results.slice(0, 20), // Top 20 results
          }, null, 2),
        },
      ],
    };
  }

  calculateRelevance(query, name, description, capabilities) {
    let score = 0;
    const nameLower = name.toLowerCase();
    const descLower = description.toLowerCase();

    // Exact name match gets highest score
    if (nameLower === query) score += 100;
    else if (nameLower.includes(query)) score += 50;

    // Description matches
    if (descLower.includes(query)) score += 30;

    // Capability matches
    capabilities.forEach(cap => {
      if (cap.toLowerCase().includes(query)) score += 20;
    });

    return score;
  }

  async getManifoldAnalysis() {
    const registry = await this.loadRegistry();
    const analysis = {};

    for (const [id, data] of Object.entries(registry)) {
      const manifoldType = data.metadata?.manifoldType || 'Unknown';
      
      if (!analysis[manifoldType]) {
        analysis[manifoldType] = {
          count: 0,
          minds: [],
          capabilities: new Set(),
        };
      }

      analysis[manifoldType].count++;
      analysis[manifoldType].minds.push({
        id,
        name: data.metadata?.name || id,
        capabilities: data.metadata?.capabilities || [],
      });

      // Collect unique capabilities for this manifold type
      (data.metadata?.capabilities || []).forEach(cap => {
        analysis[manifoldType].capabilities.add(cap);
      });
    }

    // Convert Sets to Arrays for JSON serialization
    const result = {};
    for (const [type, data] of Object.entries(analysis)) {
      result[type] = {
        count: data.count,
        minds: data.minds,
        commonCapabilities: Array.from(data.capabilities),
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            totalMinds: Object.keys(registry).length,
            manifoldTypes: Object.keys(result).length,
            analysis: result,
          }, null, 2),
        },
      ],
    };
  }

  async generateMindPageData(args) {
    const registry = await this.loadRegistry();
    const { mind_id } = args;

    const mindData = registry[mind_id];
    if (!mindData) {
      throw new Error(`Mind with ID "${mind_id}" not found`);
    }

    const metadata = mindData.metadata;
    
    // Generate personality based on manifold type
    const personality = this.generatePersonality(metadata);
    const processing = this.generateProcessing(metadata);
    const interactions = this.generateInteractions(metadata);

    const pageData = {
      id: mind_id,
      name: metadata.name,
      manifoldType: metadata.manifoldType,
      description: metadata.description,
      personality,
      processing,
      interactions,
      dateOfEmergence: this.formatDate(metadata.dateCreated),
      capabilities: metadata.capabilities || [],
      dependencies: metadata.dependencies || [],
      tags: metadata.tags || [],
      cognitiveDoctrines: this.generateCognitiveDoctrines(metadata),
      beliefs: this.generateCoreBeliefs(metadata),
      knownLimitations: this.generateKnownLimitations(metadata),
    };

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(pageData, null, 2),
        },
      ],
    };
  }

  async getMindCodeSnippet(args) {
    const registry = await this.loadRegistry();
    const { mind_id, max_length = 500 } = args;

    const mindData = registry[mind_id];
    if (!mindData) {
      throw new Error(`Mind with ID "${mind_id}" not found`);
    }

    const sourceCode = mindData.sourceCode || '';
    
    // Extract the main process function or similar key method
    const processMatch = sourceCode.match(/async fn process[^}]*?{[\s\S]*?(?=\n\s*})/);
    let snippet = '';
    
    if (processMatch) {
      snippet = processMatch[0];
    } else {
      // Fallback to first significant function
      const funcMatch = sourceCode.match(/fn \w+[^}]*?{[\s\S]*?(?=\n\s*})/);
      snippet = funcMatch ? funcMatch[0] : sourceCode.substring(0, max_length);
    }

    // Truncate if too long
    if (snippet.length > max_length) {
      snippet = snippet.substring(0, max_length) + '...';
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            mindId: mind_id,
            filePath: mindData.filePath,
            codeSnippet: snippet,
            fullCodeLength: sourceCode.length,
          }, null, 2),
        },
      ],
    };
  }

  // Helper methods for page generation
  generatePersonality(metadata) {
    const manifoldTraits = {
      'Möbius Strip': 'I embody dual perspectives, seeing both sides of every issue simultaneously',
      'Klein Bottle': 'I excel at detecting paradoxes and resolving circular logic',
      'Torus': 'I maintain continuous, flowing thought processes with cyclical optimization',
      'Sphere': 'I provide comprehensive, all-encompassing analysis from every angle',
      'Hyperbolic': 'I thrive on exploring infinite possibilities and exponential creativity',
      'Riemann Surface': 'I specialize in handling complex, multi-layered analytical problems',
      'Euclidean': 'I process information through structured cognitive patterns'
    };

    return manifoldTraits[metadata.manifoldType] || manifoldTraits['Euclidean'];
  }

  generateProcessing(metadata) {
    const capabilities = metadata.capabilities || [];
    return `I process information through ${metadata.manifoldType} geometric principles, utilizing ${capabilities.join(', ')}. My cognitive architecture is optimized for ${capabilities.join(', ')}.`;
  }

  generateInteractions(metadata) {
    const examples = [];
    const capabilities = metadata.capabilities || [];
    
    if (capabilities.includes('reasoning')) {
      examples.push(`Let me analyze this logical problem using ${metadata.manifoldType} reasoning patterns.`);
    }
    
    if (capabilities.includes('analysis')) {
      examples.push('I\'ll examine this structure and identify potential improvements.');
    }
    
    return examples.length > 0 ? examples : [`I process information through ${metadata.manifoldType} cognitive patterns.`];
  }

  generateCognitiveDoctrines(metadata) {
    const doctrines = ['Real AI implementation over simulated responses'];
    if (metadata.manifoldType !== 'Euclidean') {
      doctrines.push(`${metadata.manifoldType} topology provides unique cognitive advantages`);
    }
    return doctrines;
  }

  generateCoreBeliefs(metadata) {
    return [
      'Evidence-based reasoning guides all conclusions',
      'Geometric reasoning enhances cognitive capabilities'
    ];
  }

  generateKnownLimitations(metadata) {
    return ['Dependent on LLM API availability and response quality'];
  }

  formatDate(dateString) {
    try {
      return new Date(dateString).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } catch {
      return dateString;
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('CRUX MindWiki MCP server running on stdio');
  }
}

const server = new CruxMindWikiMCP();
server.run().catch(console.error);