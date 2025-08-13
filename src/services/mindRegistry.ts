import { MindImplementation, MindRegistry, MindSearchFilter } from '../types/mind';

class MindRegistryService {
  private registry: MindRegistry = {
    minds: {},
    categories: {},
    featured: [],
    statistics: {
      totalMinds: 0,
      byManifoldType: {},
      byCategory: {},
      mostUsed: []
    }
  };

  // Core registry operations
  async addMind(mindId: string, implementation: MindImplementation): Promise<void> {
    this.registry.minds[mindId] = implementation;
    this.updateStatistics();
    await this.persistRegistry();
  }

  async getMind(mindId: string): Promise<MindImplementation | null> {
    return this.registry.minds[mindId] || null;
  }

  async searchMinds(filter: MindSearchFilter): Promise<MindImplementation[]> {
    const minds = Object.values(this.registry.minds);
    
    return minds.filter(mind => {
      const metadata = mind.metadata;
      
      if (filter.manifoldType && metadata.manifoldType !== filter.manifoldType) {
        return false;
      }
      
      if (filter.capabilities && !filter.capabilities.every(cap => 
        metadata.capabilities.includes(cap))) {
        return false;
      }
      
      if (filter.author && metadata.author !== filter.author) {
        return false;
      }
      
      if (filter.tags && !filter.tags.every(tag => 
        metadata.tags.includes(tag))) {
        return false;
      }
      
      return true;
    });
  }

  async getAllMinds(): Promise<Record<string, MindImplementation>> {
    return this.registry.minds;
  }

  async getCategories(): Promise<Record<string, string[]>> {
    return this.registry.categories;
  }

  async getFeaturedMinds(): Promise<string[]> {
    return this.registry.featured;
  }

  async getStatistics() {
    return this.registry.statistics;
  }

  // Mind code generation for projects
  async generateMindForProject(mindId: string, projectType: 'rust' | 'typescript'): Promise<string> {
    const mind = await this.getMind(mindId);
    if (!mind) {
      throw new Error(`Mind ${mindId} not found`);
    }

    if (projectType === 'rust') {
      return this.generateRustMindCode(mind);
    } else {
      return this.generateTypescriptMindCode(mind);
    }
  }

  private generateRustMindCode(mind: MindImplementation): string {
    const { metadata, sourceCode } = mind;
    
    return `// Generated Mind: ${metadata.name}
// Version: ${metadata.version}
// Generated from CRUX Mind Registry
// Repository: ${metadata.repository || 'crux-mindwiki'}

use async_trait::async_trait;
use crux_core::{Mind, Context, CruxResult};

${sourceCode}

// Auto-generated trait implementation boilerplate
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

  private generateTypescriptMindCode(mind: MindImplementation): string {
    const { metadata, sourceCode } = mind;
    
    return `// Generated Mind: ${metadata.name}
// Version: ${metadata.version}
// Generated from CRUX Mind Registry
// Repository: ${metadata.repository || 'crux-mindwiki'}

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

  // Repository scanning and auto-import
  async scanRepositoryForMinds(repoPath: string): Promise<void> {
    // This would scan a repository for mind implementations
    // and automatically add them to the registry
    console.log(`Scanning ${repoPath} for minds...`);
    // Implementation would parse Rust files and extract mind metadata
  }

  private updateStatistics(): void {
    const minds = Object.values(this.registry.minds);
    
    this.registry.statistics.totalMinds = minds.length;
    
    // Count by manifold type
    this.registry.statistics.byManifoldType = {};
    minds.forEach(mind => {
      const type = mind.metadata.manifoldType;
      this.registry.statistics.byManifoldType[type] = 
        (this.registry.statistics.byManifoldType[type] || 0) + 1;
    });
    
    // Count by category
    this.registry.statistics.byCategory = {};
    Object.entries(this.registry.categories).forEach(([category, mindIds]) => {
      this.registry.statistics.byCategory[category] = mindIds.length;
    });
    
    // Most used (would need usage tracking)
    this.registry.statistics.mostUsed = minds
      .sort((a, b) => (b.metadata.usageCount || 0) - (a.metadata.usageCount || 0))
      .slice(0, 10)
      .map(mind => mind.metadata.name);
  }

  private async persistRegistry(): Promise<void> {
    // In a real implementation, this would save to a database or file system
    localStorage.setItem('mindRegistry', JSON.stringify(this.registry));
  }

  async loadRegistry(): Promise<void> {
    try {
      // Try to load from localStorage first
      const saved = localStorage.getItem('mindRegistry');
      if (saved) {
        this.registry = JSON.parse(saved);
      } else {
        // Fallback: load from the actual registry file
        const response = await fetch('/mind-registry.json');
        if (response.ok) {
          const registryData = await response.json();
          // Transform the data to match our expected format
          this.registry.minds = registryData;
          this.updateStatistics();
        }
      }
    } catch (error) {
      console.error('Failed to load registry:', error);
      // Initialize with empty registry as fallback
      this.registry = {
        minds: {},
        categories: {},
        featured: [],
        statistics: {
          totalMinds: 0,
          byManifoldType: {},
          byCategory: {},
          mostUsed: []
        }
      };
    }
  }
}

export const mindRegistryService = new MindRegistryService();
