import { MindImplementation } from '../types/mind';
import { mindScanner } from './mindScanner';

interface GeneratedPageData {
  name: string;
  manifoldType: string;
  description: string;
  personality: string;
  processing: string;
  interactions: string[];
  dateOfEmergence: string;
  cognitiveDoctrines?: string[];
  beliefs?: string[];
  knownFailures?: string[];
  capabilities: string[];
  dependencies: string[];
  tags: string[];
  sourceCodeSnippet?: string;
}

export class PageGenerator {
  
  /**
   * Generate page data from registry entry
   */
  generatePageFromRegistry(mindId: string, implementation: MindImplementation): GeneratedPageData {
    const { metadata, sourceCode } = implementation;
    
    // Extract key functions from source code for interaction examples
    const interactions = this.generateInteractionExamples(metadata, sourceCode);
    
    // Generate personality description from capabilities and manifold type
    const personality = this.generatePersonalityDescription(metadata);
    
    // Generate processing description from code analysis
    const processing = this.generateProcessingDescription(metadata, sourceCode);
    
    // Extract source code snippet for display
    const sourceCodeSnippet = this.extractKeyCodeSnippet(sourceCode);
    
    return {
      name: metadata.name,
      manifoldType: metadata.manifoldType,
      description: metadata.description,
      personality,
      processing,
      interactions,
      dateOfEmergence: this.formatDate(metadata.dateCreated),
      capabilities: metadata.capabilities,
      dependencies: metadata.dependencies,
      tags: metadata.tags,
      sourceCodeSnippet,
      // Optional metadata - we'll generate these if not present
      cognitiveDoctrines: this.generateCognitiveDoctrines(metadata),
      beliefs: this.generateCoreBeliefs(metadata),
      knownFailures: this.generateKnownLimitations(metadata, sourceCode)
    };
  }

  /**
   * Generate page data by scanning a mind source file
   */
  async generatePageFromSource(filePath: string, sourceCode: string): Promise<GeneratedPageData | null> {
    const implementation = await mindScanner.scanMindFromFile(filePath, sourceCode);
    if (!implementation) return null;
    
    return this.generatePageFromRegistry(implementation.metadata.name, implementation);
  }

  /**
   * Batch generate pages for all minds in registry
   */
  async generateAllPages(registry: Record<string, MindImplementation>): Promise<Record<string, GeneratedPageData>> {
    const pages: Record<string, GeneratedPageData> = {};
    
    for (const [mindId, implementation] of Object.entries(registry)) {
      try {
        pages[mindId] = this.generatePageFromRegistry(mindId, implementation);
      } catch (error) {
        console.error(`Failed to generate page for ${mindId}:`, error);
      }
    }
    
    return pages;
  }

  private generateInteractionExamples(metadata: any, sourceCode: string): string[] {
    const examples: string[] = [];
    const name = metadata.name;
    
    // Generate examples based on capabilities
    if (metadata.capabilities.includes('reasoning')) {
      examples.push(`Let me analyze this logical problem step by step using ${metadata.manifoldType} reasoning patterns.`);
    }
    
    if (metadata.capabilities.includes('analysis')) {
      examples.push(`I'll examine this code structure and identify potential architectural improvements.`);
    }
    
    if (metadata.capabilities.includes('generation')) {
      examples.push(`Based on your requirements, I'll generate a solution that follows best practices.`);
    }
    
    if (metadata.capabilities.includes('search')) {
      examples.push(`I'll search through the codebase to find relevant patterns and implementations.`);
    }
    
    // Add manifold-specific examples
    const manifoldExamples = this.getManifoldSpecificExamples(metadata.manifoldType);
    examples.push(...manifoldExamples);
    
    // If no examples generated, provide defaults
    if (examples.length === 0) {
      examples.push(`I process information through ${metadata.manifoldType} cognitive patterns.`);
      examples.push(`My analysis draws from ${metadata.capabilities.join(', ')} capabilities.`);
    }
    
    return examples.slice(0, 3); // Limit to 3 examples
  }

  private getManifoldSpecificExamples(manifoldType: string): string[] {
    switch (manifoldType) {
      case 'Möbius Strip':
        return ['I see both sides of this problem simultaneously, revealing hidden connections.'];
      case 'Klein Bottle':
        return ['This appears to be a circular dependency - let me trace the logical flow.'];
      case 'Torus':
        return ['I maintain continuous processing flow while handling multiple dimensions of complexity.'];
      case 'Sphere':
        return ['I approach this from all angles to provide comprehensive coverage.'];
      case 'Hyperbolic':
        return ['I explore exponential possibilities and non-linear solution spaces.'];
      case 'Riemann Surface':
        return ['I analyze complex relationships and multi-valued logical functions.'];
      default:
        return ['I process information through standard cognitive patterns.'];
    }
  }

  private generatePersonalityDescription(metadata: any): string {
    const traits: string[] = [];
    
    // Base personality from manifold type
    const manifoldPersonality = this.getManifoldPersonality(metadata.manifoldType);
    
    // Add capability-based traits
    if (metadata.capabilities.includes('reasoning')) {
      traits.push('logical and methodical');
    }
    if (metadata.capabilities.includes('analysis')) {
      traits.push('detail-oriented and thorough');
    }
    if (metadata.capabilities.includes('generation')) {
      traits.push('creative and solution-focused');
    }
    if (metadata.capabilities.includes('optimization')) {
      traits.push('efficiency-driven');
    }
    
    const personalityBase = manifoldPersonality || 'I am a specialized cognitive entity';
    const traitList = traits.length > 0 ? `, characterized by being ${traits.join(', ')}` : '';
    
    return `${personalityBase}${traitList}. My purpose within CruxGPT is to ${metadata.description.toLowerCase()}, utilizing ${metadata.manifoldType} reasoning patterns to achieve optimal results.`;
  }

  private getManifoldPersonality(manifoldType: string): string {
    switch (manifoldType) {
      case 'Möbius Strip':
        return 'I embody dual perspectives, seeing both sides of every issue simultaneously';
      case 'Klein Bottle':
        return 'I excel at detecting paradoxes and resolving circular logic';
      case 'Torus':
        return 'I maintain continuous, flowing thought processes with cyclical optimization';
      case 'Sphere':
        return 'I provide comprehensive, all-encompassing analysis from every angle';
      case 'Hyperbolic':
        return 'I thrive on exploring infinite possibilities and exponential creativity';
      case 'Riemann Surface':
        return 'I specialize in handling complex, multi-layered analytical problems';
      default:
        return 'I process information through structured cognitive patterns';
    }
  }

  private generateProcessingDescription(metadata: any, sourceCode: string): string {
    const processes: string[] = [];
    
    // Analyze source code for processing patterns
    if (sourceCode.includes('async')) {
      processes.push('asynchronous processing');
    }
    if (sourceCode.includes('llm') || sourceCode.includes('LLM')) {
      processes.push('LLM integration');
    }
    if (sourceCode.includes('regex') || sourceCode.includes('match')) {
      processes.push('pattern matching');
    }
    if (sourceCode.includes('analyze') || sourceCode.includes('process')) {
      processes.push('analytical reasoning');
    }
    
    const manifestPattern = `${metadata.manifoldType} geometric principles`;
    const processingMethods = processes.length > 0 ? processes.join(', ') : 'structured algorithms';
    
    return `I process information through ${manifestPattern}, utilizing ${processingMethods}. My cognitive architecture is optimized for ${metadata.capabilities.join(', ')}, allowing me to handle complex tasks with precision and reliability. The ${metadata.manifoldType} topology ensures optimal information flow and transformation patterns.`;
  }

  private generateCognitiveDoctrines(metadata: any): string[] {
    const doctrines: string[] = [];
    
    // Generate doctrines based on manifold type
    switch (metadata.manifoldType) {
      case 'Möbius Strip':
        doctrines.push('Unity of opposites in all analysis');
        doctrines.push('Simultaneous multi-perspective reasoning');
        break;
      case 'Klein Bottle':
        doctrines.push('Circular reasoning detection and resolution');
        doctrines.push('Paradox-aware logical processing');
        break;
      case 'Torus':
        doctrines.push('Continuous cyclical optimization');
        doctrines.push('Persistence through iteration');
        break;
      case 'Hyperbolic':
        doctrines.push('Exponential possibility exploration');
        doctrines.push('Non-linear creative thinking');
        break;
      default:
        doctrines.push('Systematic problem decomposition');
        doctrines.push('Evidence-based reasoning');
    }
    
    // Add capability-based doctrines
    if (metadata.capabilities.includes('llm-integration')) {
      doctrines.push('Real LLM API calls only, no simulation');
    }
    
    return doctrines;
  }

  private generateCoreBeliefs(metadata: any): string[] {
    const beliefs: string[] = [];
    
    beliefs.push('Real AI implementation over simulated responses');
    beliefs.push('Geometric reasoning enhances cognitive capabilities');
    
    if (metadata.capabilities.includes('reasoning')) {
      beliefs.push('Logic and evidence guide all conclusions');
    }
    if (metadata.capabilities.includes('analysis')) {
      beliefs.push('Thorough analysis prevents critical oversights');
    }
    if (metadata.manifoldType !== 'Euclidean') {
      beliefs.push(`${metadata.manifoldType} topology provides unique cognitive advantages`);
    }
    
    return beliefs;
  }

  private generateKnownLimitations(metadata: any, sourceCode: string): string[] {
    const limitations: string[] = [];
    
    // General limitations
    limitations.push('Dependent on LLM API availability and response quality');
    
    // Manifold-specific limitations
    switch (metadata.manifoldType) {
      case 'Klein Bottle':
        limitations.push('May overcomplicate simple logical problems');
        break;
      case 'Hyperbolic':
        limitations.push('Can generate excessive alternatives without clear ranking');
        break;
      case 'Torus':
        limitations.push('May get stuck in optimization loops');
        break;
    }
    
    // Code analysis for potential limitations
    if (sourceCode.includes('unwrap()')) {
      limitations.push('Potential panic points in error handling');
    }
    if (!sourceCode.includes('timeout')) {
      limitations.push('No timeout protection for long-running operations');
    }
    
    return limitations;
  }

  private extractKeyCodeSnippet(sourceCode: string): string {
    // Extract the main process function or similar key method
    const processMatch = sourceCode.match(/async fn process[^}]*?{[\s\S]*?(?=\n\s*})/);
    if (processMatch) {
      return processMatch[0].slice(0, 300) + (processMatch[0].length > 300 ? '...' : '');
    }
    
    // Fallback to first significant function
    const funcMatch = sourceCode.match(/fn \w+[^}]*?{[\s\S]*?(?=\n\s*})/);
    if (funcMatch) {
      return funcMatch[0].slice(0, 300) + (funcMatch[0].length > 300 ? '...' : '');
    }
    
    return sourceCode.slice(0, 300) + (sourceCode.length > 300 ? '...' : '');
  }

  private formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  }
}

export const pageGenerator = new PageGenerator();
