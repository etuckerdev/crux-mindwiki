import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Search, 
  Download, 
  Code, 
  Package,
  GitBranch,
  Users,
  TrendingUp,
  Eye,
  Copy,
  Brain
} from 'lucide-react';

interface MindMetadata {
  name: string;
  description: string;
  manifoldType: string;
  capabilities: string[];
  tags: string[];
  version: string;
}

interface MindImplementation {
  metadata: MindMetadata;
  sourceCode: string;
  filePath?: string;
}

export default function SimpleRegistry() {
  const [minds, setMinds] = useState<Record<string, MindImplementation>>({});
  const [filteredMinds, setFilteredMinds] = useState<MindImplementation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMind, setSelectedMind] = useState<MindImplementation | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [manifestFilter, setManifestFilter] = useState('');

  useEffect(() => {
    loadLocalRegistry();
  }, []);

  useEffect(() => {
    filterMinds();
  }, [minds, searchTerm, manifestFilter]);

  const loadLocalRegistry = () => {
    try {
      const saved = localStorage.getItem('mindRegistry');
      if (saved) {
        const parsed = JSON.parse(saved);
        setMinds(parsed);
      }
    } catch (error) {
      console.error('Failed to load registry:', error);
    }
  };

  const filterMinds = () => {
    let filtered = Object.values(minds);
    
    if (searchTerm) {
      filtered = filtered.filter(mind => 
        mind.metadata.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mind.metadata.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mind.metadata.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (manifestFilter) {
      filtered = filtered.filter(mind => 
        mind.metadata.manifoldType === manifestFilter
      );
    }
    
    setFilteredMinds(filtered);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleDownload = (mind: MindImplementation, format: 'rust' | 'typescript') => {
    const code = generateCodeForFormat(mind, format);
    const filename = `${mind.metadata.name.toLowerCase()}.${format === 'rust' ? 'rs' : 'ts'}`;
    
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateCodeForFormat = (mind: MindImplementation, format: 'rust' | 'typescript'): string => {
    const { metadata, sourceCode } = mind;
    
    if (format === 'rust') {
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
    } else {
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
  };

  const manifestTypes = Array.from(new Set(Object.values(minds).map(m => m.metadata.manifoldType)));
  const stats = {
    total: Object.keys(minds).length,
    manifoldTypes: manifestTypes.length,
    capabilities: Array.from(new Set(Object.values(minds).flatMap(m => m.metadata.capabilities))).length
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-indigo-100 rounded-2xl">
            <Globe className="text-indigo-600" size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-stone-900">Global Mind Registry</h1>
            <p className="text-stone-600">
              Browse, download, and integrate minds from the CRUX ecosystem
            </p>
          </div>
        </div>
        
        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <Package className="text-indigo-600" size={20} />
              <span className="text-2xl font-bold text-stone-900">{stats.total}</span>
            </div>
            <p className="text-sm text-stone-600">Total Minds</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <GitBranch className="text-green-600" size={20} />
              <span className="text-2xl font-bold text-stone-900">{stats.manifoldTypes}</span>
            </div>
            <p className="text-sm text-stone-600">Manifold Types</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <Brain className="text-blue-600" size={20} />
              <span className="text-2xl font-bold text-stone-900">{stats.capabilities}</span>
            </div>
            <p className="text-sm text-stone-600">Capabilities</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-purple-600" size={20} />
              <span className="text-2xl font-bold text-stone-900">{filteredMinds.length}</span>
            </div>
            <p className="text-sm text-stone-600">Showing</p>
          </div>
        </div>
      </header>

      {/* Search and Filters */}
      <div className="bg-white rounded-3xl shadow-soft p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400" size={20} />
            <input
              type="text"
              placeholder="Search minds by name, description, or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={manifestFilter}
              onChange={(e) => setManifestFilter(e.target.value)}
              className="px-4 py-3 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Manifolds</option>
              {manifestTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* CLI Instructions */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-3xl p-6 mb-6">
        <h3 className="font-semibold text-stone-900 mb-3">🚀 Use the CLI Tool</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white rounded-2xl p-4">
            <code className="text-indigo-600 font-mono">npm run mind:scan /path/to/repo</code>
            <p className="text-stone-600 mt-1">Scan and add minds to registry</p>
          </div>
          <div className="bg-white rounded-2xl p-4">
            <code className="text-green-600 font-mono">npm run mind:list</code>
            <p className="text-stone-600 mt-1">List all available minds</p>
          </div>
          <div className="bg-white rounded-2xl p-4">
            <code className="text-purple-600 font-mono">npm run mind:pull ReasoningMind</code>
            <p className="text-stone-600 mt-1">Pull a mind into your project</p>
          </div>
        </div>
      </div>

      {/* Mind Grid */}
      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredMinds.map((mind, index) => (
          <div key={index} className="bg-white rounded-3xl shadow-soft p-6 hover:shadow-soft-lg transition-all duration-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-stone-900 mb-1">
                  {mind.metadata.name}
                </h3>
                <p className="text-sm text-stone-600 mb-2">
                  {mind.metadata.manifoldType}
                </p>
              </div>
            </div>
            
            <p className="text-stone-700 text-sm mb-4 line-clamp-3">
              {mind.metadata.description}
            </p>
            
            {/* Capabilities */}
            <div className="flex flex-wrap gap-1 mb-4">
              {mind.metadata.capabilities.slice(0, 3).map(cap => (
                <span
                  key={cap}
                  className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-lg"
                >
                  {cap}
                </span>
              ))}
              {mind.metadata.capabilities.length > 3 && (
                <span className="px-2 py-1 bg-stone-100 text-stone-600 text-xs rounded-lg">
                  +{mind.metadata.capabilities.length - 3} more
                </span>
              )}
            </div>
            
            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedMind(mind)}
                className="flex items-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-colors text-sm"
              >
                <Eye size={14} />
                View
              </button>
              <button
                onClick={() => handleDownload(mind, 'rust')}
                className="flex items-center gap-2 px-3 py-2 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-colors text-sm"
              >
                <Download size={14} />
                Rust
              </button>
              <button
                onClick={() => handleDownload(mind, 'typescript')}
                className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors text-sm"
              >
                <Download size={14} />
                TS
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mind Detail Modal */}
      {selectedMind && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-3xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-3xl font-bold text-stone-900 mb-2">
                  {selectedMind.metadata.name}
                </h2>
                <p className="text-stone-600">{selectedMind.metadata.description}</p>
              </div>
              <button
                onClick={() => setSelectedMind(null)}
                className="p-2 hover:bg-stone-100 rounded-xl text-2xl"
              >
                ×
              </button>
            </div>
            
            {/* Mind Details */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-semibold text-stone-900 mb-2">Metadata</h3>
                <div className="space-y-2 text-sm">
                  <div><strong>Manifold Type:</strong> {selectedMind.metadata.manifoldType}</div>
                  <div><strong>Version:</strong> {selectedMind.metadata.version}</div>
                  <div><strong>Tags:</strong> {selectedMind.metadata.tags.join(', ')}</div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-stone-900 mb-2">Capabilities</h3>
                <div className="flex flex-wrap gap-1">
                  {selectedMind.metadata.capabilities.map(cap => (
                    <span
                      key={cap}
                      className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-lg"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Code Preview */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-stone-900">Source Code</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyToClipboard(selectedMind.sourceCode)}
                    className="flex items-center gap-2 px-3 py-1 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition-colors text-sm"
                  >
                    <Copy size={14} />
                    Copy
                  </button>
                  <button
                    onClick={() => setShowCode(!showCode)}
                    className="flex items-center gap-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm"
                  >
                    <Code size={14} />
                    {showCode ? 'Hide' : 'Show'} Code
                  </button>
                </div>
              </div>
              
              {showCode && (
                <pre className="bg-stone-50 p-4 rounded-2xl text-sm overflow-x-auto max-h-96">
                  <code>{selectedMind.sourceCode}</code>
                </pre>
              )}
            </div>
            
            {/* Download Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => handleDownload(selectedMind, 'rust')}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
              >
                <Download size={16} />
                Download for Rust
              </button>
              <button
                onClick={() => handleDownload(selectedMind, 'typescript')}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                <Download size={16} />
                Download for TypeScript
              </button>
            </div>
          </div>
        </div>
      )}

      {stats.total === 0 && (
        <div className="text-center py-12">
          <div className="p-4 bg-stone-100 rounded-3xl inline-block mb-4">
            <Package className="text-stone-600" size={48} />
          </div>
          <h3 className="text-xl font-semibold text-stone-800 mb-2">No minds in registry</h3>
          <p className="text-stone-600 mb-4">
            Run <code className="bg-stone-100 px-2 py-1 rounded text-sm">npm run mind:scan /path/to/crux-core</code> to populate the registry.
          </p>
        </div>
      )}

      {filteredMinds.length === 0 && stats.total > 0 && (
        <div className="text-center py-12">
          <div className="p-4 bg-stone-100 rounded-3xl inline-block mb-4">
            <Search className="text-stone-600" size={48} />
          </div>
          <h3 className="text-xl font-semibold text-stone-800 mb-2">No minds found</h3>
          <p className="text-stone-600">
            Try adjusting your search terms or filters to find more minds.
          </p>
        </div>
      )}
    </div>
  );
}