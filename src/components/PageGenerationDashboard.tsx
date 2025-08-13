import React, { useState, useEffect } from 'react';
import { Zap, Download, RefreshCw, CheckCircle, AlertCircle, FileText, Eye } from 'lucide-react';
import { pageGenerator } from '../utils/pageGenerator';
import { mindRegistryService } from '../services/mindRegistry';

interface GenerationStats {
  total: number;
  successful: number;
  failed: number;
  processing: boolean;
}

interface GeneratedPageInfo {
  mindId: string;
  name: string;
  status: 'pending' | 'success' | 'error';
  error?: string;
  pageData?: any;
}

export default function PageGenerationDashboard() {
  const [registry, setRegistry] = useState<any>({});
  const [generatedPages, setGeneratedPages] = useState<Record<string, GeneratedPageInfo>>({});
  const [stats, setStats] = useState<GenerationStats>({
    total: 0,
    successful: 0,
    failed: 0,
    processing: false
  });
  const [selectedMind, setSelectedMind] = useState<string | null>(null);

  useEffect(() => {
    loadRegistry();
  }, []);

  const loadRegistry = async () => {
    try {
      await mindRegistryService.loadRegistry();
      const registryData = await mindRegistryService.getAllMinds();
      setRegistry(registryData);
      
      // Initialize generation tracking
      const initialPages: Record<string, GeneratedPageInfo> = {};
      Object.keys(registryData).forEach(mindId => {
        initialPages[mindId] = {
          mindId,
          name: registryData[mindId].metadata.name,
          status: 'pending'
        };
      });
      setGeneratedPages(initialPages);
      
      setStats(prev => ({ ...prev, total: Object.keys(registryData).length }));
    } catch (error) {
      console.error('Failed to load registry:', error);
    }
  };

  const generateAllPages = async () => {
    setStats(prev => ({ ...prev, processing: true, successful: 0, failed: 0 }));
    
    for (const mindId of Object.keys(registry)) {
      try {
        setGeneratedPages(prev => ({
          ...prev,
          [mindId]: { ...prev[mindId], status: 'pending' }
        }));

        const pageData = pageGenerator.generatePageFromRegistry(mindId, registry[mindId]);
        
        setGeneratedPages(prev => ({
          ...prev,
          [mindId]: { 
            ...prev[mindId], 
            status: 'success',
            pageData 
          }
        }));
        
        setStats(prev => ({ ...prev, successful: prev.successful + 1 }));
        
        // Small delay to show progress
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        setGeneratedPages(prev => ({
          ...prev,
          [mindId]: { 
            ...prev[mindId], 
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error'
          }
        }));
        
        setStats(prev => ({ ...prev, failed: prev.failed + 1 }));
      }
    }
    
    setStats(prev => ({ ...prev, processing: false }));
  };

  const generateSinglePage = async (mindId: string) => {
    try {
      setGeneratedPages(prev => ({
        ...prev,
        [mindId]: { ...prev[mindId], status: 'pending' }
      }));

      const pageData = pageGenerator.generatePageFromRegistry(mindId, registry[mindId]);
      
      setGeneratedPages(prev => ({
        ...prev,
        [mindId]: { 
          ...prev[mindId], 
          status: 'success',
          pageData 
        }
      }));
    } catch (error) {
      setGeneratedPages(prev => ({
        ...prev,
        [mindId]: { 
          ...prev[mindId], 
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }));
    }
  };

  const exportPages = () => {
    const successfulPages = Object.values(generatedPages)
      .filter(page => page.status === 'success' && page.pageData)
      .reduce((acc, page) => {
        acc[page.mindId] = page.pageData;
        return acc;
      }, {} as Record<string, any>);

    const dataStr = JSON.stringify(successfulPages, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'generated-mind-pages.json';
    link.click();
    
    URL.revokeObjectURL(url);
  };

  const StatusIcon = ({ status }: { status: string }) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'error':
        return <AlertCircle className="text-red-600" size={20} />;
      case 'pending':
        return <RefreshCw className="text-gray-400 animate-spin" size={20} />;
      default:
        return <div className="w-5 h-5 bg-gray-300 rounded-full" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 lg:p-8">
      <header className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-purple-100 rounded-2xl">
            <Zap className="text-purple-600" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-stone-900 tracking-tight">Page Generation Dashboard</h1>
        </div>
        <p className="text-stone-600 leading-relaxed max-w-3xl">
          Auto-generate comprehensive pages for all minds in the registry. Uses the mind scanner and 
          registry data to create detailed documentation pages with personality descriptions, 
          interaction examples, and technical details.
        </p>
      </header>

      {/* Stats and Controls */}
      <div className="bg-white rounded-3xl shadow-soft p-6 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-stone-900">{stats.total}</div>
              <div className="text-sm text-stone-600">Total Minds</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.successful}</div>
              <div className="text-sm text-stone-600">Generated</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
              <div className="text-sm text-stone-600">Failed</div>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={generateAllPages}
              disabled={stats.processing}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
            >
              {stats.processing ? <RefreshCw className="animate-spin" size={16} /> : <Zap size={16} />}
              {stats.processing ? 'Generating...' : 'Generate All Pages'}
            </button>
            
            <button
              onClick={exportPages}
              disabled={stats.successful === 0}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
            >
              <Download size={16} />
              Export Pages
            </button>
          </div>
        </div>
        
        {stats.processing && (
          <div className="bg-purple-50 rounded-2xl p-4">
            <div className="flex items-center gap-3 text-purple-700">
              <RefreshCw className="animate-spin" size={20} />
              <span className="font-medium">Generating pages...</span>
              <span className="text-sm">
                {stats.successful + stats.failed} / {stats.total} completed
              </span>
            </div>
            <div className="mt-2 bg-purple-200 rounded-full h-2">
              <div 
                className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((stats.successful + stats.failed) / stats.total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mind List */}
      <div className="bg-white rounded-3xl shadow-soft overflow-hidden">
        <div className="bg-stone-100 px-6 py-4 border-b border-stone-200">
          <h2 className="font-bold text-stone-900">Mind Pages</h2>
        </div>
        
        <div className="divide-y divide-stone-100">
          {Object.values(generatedPages).map((page) => (
            <div key={page.mindId} className="p-4 hover:bg-stone-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <StatusIcon status={page.status} />
                  <div>
                    <h3 className="font-semibold text-stone-900">{page.name}</h3>
                    <p className="text-sm text-stone-600">{page.mindId}</p>
                    {page.error && (
                      <p className="text-sm text-red-600 mt-1">{page.error}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {page.status === 'success' && (
                    <button
                      onClick={() => setSelectedMind(selectedMind === page.mindId ? null : page.mindId)}
                      className="text-indigo-600 hover:text-indigo-700 p-2 rounded-lg hover:bg-indigo-50 transition-colors"
                      title="Preview Page"
                    >
                      <Eye size={16} />
                    </button>
                  )}
                  
                  <button
                    onClick={() => generateSinglePage(page.mindId)}
                    disabled={page.status === 'pending'}
                    className="text-stone-600 hover:text-stone-700 p-2 rounded-lg hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Regenerate Page"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>
              
              {/* Page Preview */}
              {selectedMind === page.mindId && page.pageData && (
                <div className="mt-4 p-4 bg-stone-50 rounded-2xl">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText size={16} className="text-stone-600" />
                    <span className="font-medium text-stone-700">Generated Page Preview</span>
                  </div>
                  
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="font-medium text-stone-700">Manifold Type:</span>
                      <span className="ml-2 text-stone-600">{page.pageData.manifoldType}</span>
                    </div>
                    
                    <div>
                      <span className="font-medium text-stone-700">Capabilities:</span>
                      <div className="ml-2 flex flex-wrap gap-1 mt-1">
                        {page.pageData.capabilities.map((cap: string, idx: number) => (
                          <span key={idx} className="bg-stone-200 text-stone-700 px-2 py-1 rounded text-xs">
                            {cap}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <span className="font-medium text-stone-700">Generated Description:</span>
                      <p className="ml-2 text-stone-600 mt-1 leading-relaxed">
                        {page.pageData.description.slice(0, 200)}
                        {page.pageData.description.length > 200 && '...'}
                      </p>
                    </div>
                    
                    <div>
                      <span className="font-medium text-stone-700">Interaction Examples:</span>
                      <ul className="ml-2 mt-1 space-y-1">
                        {page.pageData.interactions.slice(0, 2).map((interaction: string, idx: number) => (
                          <li key={idx} className="text-stone-600 italic">
                            "{interaction.slice(0, 100)}{interaction.length > 100 && '...'}"
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Usage Instructions */}
      <div className="bg-indigo-50 rounded-3xl p-6 mt-8">
        <h3 className="text-xl font-bold text-indigo-800 mb-4">How It Works</h3>
        <ul className="space-y-3 text-indigo-700">
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Scans the mind registry for all registered mind implementations</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Analyzes source code to extract capabilities, dependencies, and interaction patterns</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Generates personality descriptions based on manifold type and capabilities</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Creates example interactions that showcase each mind's unique perspective</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Export generated pages as JSON for integration with other systems</span>
          </li>
        </ul>
      </div>
    </div>
  );
}