import { MindImplementation } from '../types/mind';

interface ParsedMind {
  name: string;
  sourceCode: string;
  filePath: string;
  imports: string[];
  traits: string[];
  functions: string[];
}

export class MindScanner {
  async scanMindFromFile(filePath: string, sourceCode: string): Promise<MindImplementation | null> {
	try {
	  const parsed = this.parseRustMind(sourceCode, filePath);
	  if (!parsed) return null;
	  const metadata = this.extractMetadata(parsed, filePath);
	  return {
		metadata,
		sourceCode: parsed.sourceCode,
		tests: this.extractTests(parsed.sourceCode),
		documentation: this.extractDocumentation(parsed.sourceCode),
		examples: this.extractExamples(parsed.sourceCode)
	  };
	} catch (error) {
	  console.error(`Failed to scan mind from ${filePath}:`, error);
	  return null;
	}
  }

  private parseRustMind(sourceCode: string, filePath: string): ParsedMind | null {
	// Look for struct definitions that might be minds
	const structMatch = sourceCode.match(/(?:pub\s+)?struct\s+(\w+)\s*[{;]/);
	if (!structMatch) return null;
	const name = structMatch[1];

	// Check if this implements Mind trait
	const mindImplRegex = new RegExp(`impl.*Mind.*for\\s+${name}`, 's');
	if (!mindImplRegex.test(sourceCode)) return null;

	// Extract imports
	const imports = this.extractImports(sourceCode);

	// Extract trait implementations
	const traits = this.extractTraits(sourceCode);

	// Extract functions
	const functions = this.extractFunctions(sourceCode);

	return {
	  name,
	  sourceCode,
	  filePath,
	  imports,
	  traits,
	  functions
	};
  }

  private extractMetadata(parsed: ParsedMind, filePath: string): any {
	const { name, sourceCode } = parsed;

	// Extract description from doc comments
	const docMatch = sourceCode.match(/\/\/\/\s*(.+?)(?:\n|$)/);
	const description = docMatch ? docMatch[1] : `${name} cognitive mind implementation`;

	// Determine manifold type from code patterns
	const manifoldType = this.detectManifoldType(sourceCode, name);

	// Extract capabilities from function names and comments
	const capabilities = this.extractCapabilities(parsed);

	// Extract dependencies from imports
	const dependencies = this.extractDependencies(parsed.imports);

	// Determine tags from filename and capabilities
	const tags = this.generateTags(filePath, capabilities, manifoldType);

	return {
	  name,
	  description,
	  manifoldType,
	  capabilities,
	  dependencies,
	  version: "1.0.0", // Default version
	  tags,
	  dateCreated: new Date().toISOString(),
	  lastUpdated: new Date().toISOString(),
	  compatibility: {
		cruxVersion: ">=0.1.0",
		rustVersion: ">=1.70.0"
	  }
	};
  }

  private detectManifoldType(sourceCode: string, name: string): string {
	const nameLower = name.toLowerCase();

	// Check for explicit manifold types in name or comments
	if (nameLower.includes('mobius') || sourceCode.includes('Möbius')) return 'Möbius Strip';
	if (nameLower.includes('klein')) return 'Klein Bottle';
	if (nameLower.includes('torus')) return 'Torus';
	if (nameLower.includes('sphere')) return 'Sphere';
	if (nameLower.includes('hyperbolic')) return 'Hyperbolic';
	if (nameLower.includes('riemann')) return 'Riemann Surface';
	if (nameLower.includes('projective')) return 'Projective Plane';
	if (nameLower.includes('symplectic')) return 'Symplectic';

	// Default based on mind type
	if (nameLower.includes('reason')) return 'Klein Bottle';
	if (nameLower.includes('creative')) return 'Hyperbolic';
	if (nameLower.includes('format')) return 'Möbius Strip';
	if (nameLower.includes('continuous')) return 'Torus';

	return 'Euclidean'; // Default fallback
  }

  private extractCapabilities(parsed: ParsedMind): string[] {
	const capabilities = new Set<string>();

	// Analyze function names for capabilities
	parsed.functions.forEach(func => {
	  const funcLower = func.toLowerCase();
	  if (funcLower.includes('process')) capabilities.add('processing');
	  if (funcLower.includes('analyze')) capabilities.add('analysis');
	  if (funcLower.includes('generate')) capabilities.add('generation');
	  if (funcLower.includes('reason')) capabilities.add('reasoning');
	  if (funcLower.includes('search')) capabilities.add('search');
	  if (funcLower.includes('transform')) capabilities.add('transformation');
	  if (funcLower.includes('optimize')) capabilities.add('optimization');
	  if (funcLower.includes('validate')) capabilities.add('validation');
	});

	// Check source code for specific patterns
	if (parsed.sourceCode.includes('LLM') || parsed.sourceCode.includes('llm')) {
	  capabilities.add('llm-integration');
	}
	if (parsed.sourceCode.includes('async')) {
	  capabilities.add('async-processing');
	}
	if (parsed.sourceCode.includes('serde') || parsed.sourceCode.includes('serialize')) {
	  capabilities.add('serialization');
	}

	return Array.from(capabilities);
  }

  private extractDependencies(imports: string[]): string[] {
	const deps = new Set<string>();

	imports.forEach(imp => {
	  if (imp.includes('crux_core')) deps.add('crux-core');
	  if (imp.includes('tokio')) deps.add('tokio');
	  if (imp.includes('serde')) deps.add('serde');
	  if (imp.includes('async_trait')) deps.add('async-trait');
	  if (imp.includes('reqwest')) deps.add('reqwest');
	  if (imp.includes('uuid')) deps.add('uuid');
	});

	return Array.from(deps);
  }

  private generateTags(filePath: string, capabilities: string[], manifoldType: string): string[] {
	const tags = new Set<string>();

	// Add manifold type as tag
	tags.add(manifoldType.toLowerCase().replace(' ', '-'));

	// Add capability tags
	capabilities.forEach(cap => tags.add(cap));

	// Add path-based tags
	if (filePath.includes('crux-core')) tags.add('core');
	if (filePath.includes('cruxgpt')) tags.add('experimental');
	if (filePath.includes('test')) tags.add('testing');

	// Add functional tags based on name patterns
	const fileName = filePath.split('/').pop()?.toLowerCase() || '';
	if (fileName.includes('math')) tags.add('mathematics');
	if (fileName.includes('code')) tags.add('coding');
	if (fileName.includes('reason')) tags.add('reasoning');
	if (fileName.includes('search')) tags.add('search');
	if (fileName.includes('creative')) tags.add('creativity');

	return Array.from(tags);
  }

  private extractImports(sourceCode: string): string[] {
	const imports: string[] = [];
	const importRegex = /use\s+([^;]+);/g;
	let match;

	while ((match = importRegex.exec(sourceCode)) !== null) {
	  imports.push(match[1].trim());
	}

	return imports;
  }

  private extractTraits(sourceCode: string): string[] {
	const traits: string[] = [];
	const traitRegex = /impl.*?(\w+).*?for/g;
	let match;

	while ((match = traitRegex.exec(sourceCode)) !== null) {
	  traits.push(match[1]);
	}

	return traits;
  }

  private extractFunctions(sourceCode: string): string[] {
	const functions: string[] = [];
	const funcRegex = /(?:pub\s+)?(?:async\s+)?fn\s+(\w+)/g;
	let match;

	while ((match = funcRegex.exec(sourceCode)) !== null) {
	  functions.push(match[1]);
	}

	return functions;
  }

  private extractTests(sourceCode: string): string | undefined {
	const testMatch = sourceCode.match(/#\[cfg\(test\)\][\s\S]*?(?=\n(?:#\[|$))/);
	return testMatch ? testMatch[0] : undefined;
  }

  private extractDocumentation(sourceCode: string): string | undefined {
	const docMatches = sourceCode.match(/\/\/\/.*$/gm);
	return docMatches ? docMatches.join('\n') : undefined;
  }

  private extractExamples(sourceCode: string): string[] | undefined {
	const exampleMatches = sourceCode.match(/\/\/\/\s*#\s*Example[\s\S]*?(?=\/\/\/[^\/]|$)/g);
	return exampleMatches || undefined;
  }
}

export const mindScanner = new MindScanner();