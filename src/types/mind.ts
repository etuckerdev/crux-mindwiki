export interface MindMetadata {
  name: string;
  description: string;
  manifoldType: string;
  capabilities: string[];
  dependencies: string[];
  version: string;
  author?: string;
  license?: string;
  repository?: string;
  tags: string[];
  dateCreated: string;
  lastUpdated: string;
  usageCount?: number;
  compatibility: {
    cruxVersion: string;
    rustVersion: string;
  };
}

export interface MindImplementation {
  metadata: MindMetadata;
  sourceCode: string;
  tests?: string;
  documentation?: string;
  examples?: string[];
}

export interface MindRegistry {
  minds: Record<string, MindImplementation>;
  categories: Record<string, string[]>;
  featured: string[];
  statistics: {
    totalMinds: number;
    byManifoldType: Record<string, number>;
    byCategory: Record<string, number>;
    mostUsed: string[];
  };
}

export interface MindSearchFilter {
  manifoldType?: string;
  category?: string;
  capabilities?: string[];
  author?: string;
  tags?: string[];
  compatibility?: {
    cruxVersion?: string;
    rustVersion?: string;
  };
}
