import React, { useState, useEffect } from 'react';
import { Calendar, Cpu, MessageCircle, Layers, User, Database, Code, Zap, RefreshCw } from 'lucide-react';

interface WorkingAutoMindPageProps {
  mindId: string;
}

export default function WorkingAutoMindPage({ mindId }: WorkingAutoMindPageProps) {
  const [mindData, setMindData] = useState<any>(null);
  const [pageData, setPageData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    generatePage();
  }, [mindId]);

  const generatePage = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/mind-registry.json');
      if (!response.ok) {
        throw new Error(`Failed to load registry: ${response.status}`);
      }
      
      const registry = await response.json();
      const mind = registry[mindId];
      
      if (!mind) {
        setError(`Mind "${mindId}" not found in registry`);
        setLoading(false);
        return;
      }

      setMindData(mind);
      
      // Generate enhanced page data
      const generated = generatePageData(mindId, mind);
      setPageData(generated);
    } catch (err) {
      setError(`Failed to generate page: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const generatePageData = (id: string, mind: any) => {
    const metadata = mind.metadata;
    
    // Generate personality based on manifold type
    const personality = generatePersonality(metadata);
    
    // Generate processing description
    const processing = generateProcessing(metadata);
    
    // Generate interaction examples
    const interactions = generateInteractions(metadata);
    
    return {
      name: metadata.name,
      manifoldType: metadata.manifoldType,
      description: metadata.description,
      personality,
      processing,
      interactions,
      dateOfEmergence: formatDate(metadata.dateCreated),
      capabilities: metadata.capabilities || [],
      dependencies: metadata.dependencies || [],
      tags: metadata.tags || []
    };
  };

  const generatePersonality = (metadata: any) => {
    const manifoldTraits = {
      'Möbius Strip': 'I embody dual perspectives, seeing both sides of every issue simultaneously',
      'Klein Bottle': 'I excel at detecting paradoxes and resolving circular logic',
      'Torus': 'I maintain continuous, flowing thought processes with cyclical optimization',
      'Sphere': 'I provide comprehensive, all-encompassing analysis from every angle',
      'Hyperbolic': 'I thrive on exploring infinite possibilities and exponential creativity',
      'Riemann Surface': 'I specialize in handling complex, multi-layered analytical problems',
      'Euclidean': 'I process information through structured cognitive patterns'
    };

    const basePersonality = manifoldTraits[metadata.manifoldType] || manifoldTraits['Euclidean'];
    const capabilities = metadata.capabilities || [];
    
    let traits = [];
    if (capabilities.includes('reasoning')) traits.push('logical and methodical');
    if (capabilities.includes('analysis')) traits.push('detail-oriented and thorough');
    if (capabilities.includes('generation')) traits.push('creative and solution-focused');

    const traitText = traits.length > 0 ? `, characterized by being ${traits.join(', ')}` : '';
    
    return `${basePersonality}${traitText}. My purpose within CruxGPT is to ${metadata.description.toLowerCase()}, utilizing ${metadata.manifoldType} reasoning patterns to achieve optimal results.`;
  };

  const generateProcessing = (metadata: any) => {
    const manifestPattern = `${metadata.manifoldType} geometric principles`;
    const capabilities = metadata.capabilities || [];
    
    return `I process information through ${manifestPattern}, utilizing ${capabilities.join(', ')}. My cognitive architecture is optimized for ${capabilities.join(', ')}, allowing me to handle complex tasks with precision and reliability. The ${metadata.manifoldType} topology ensures optimal information flow and transformation patterns.`;
  };

  const generateInteractions = (metadata: any) => {
    const examples = [];
    const capabilities = metadata.capabilities || [];
    
    if (capabilities.includes('reasoning')) {
      examples.push(`Let me analyze this logical problem step by step using ${metadata.manifoldType} reasoning patterns.`);
    }
    
    if (capabilities.includes('analysis')) {
      examples.push('I\'ll examine this structure and identify potential improvements using my analytical capabilities.');
    }
    
    if (capabilities.includes('generation')) {
      examples.push('Based on your requirements, I\'ll generate a solution that follows best practices.');
    }

    // Add manifold-specific example
    const manifoldExamples = {
      'Möbius Strip': 'I see both sides of this problem simultaneously, revealing hidden connections.',
      'Klein Bottle': 'This appears to be a circular dependency - let me trace the logical flow.',
      'Torus': 'I maintain continuous processing flow while handling multiple dimensions of complexity.',
      'Hyperbolic': 'I explore exponential possibilities and non-linear solution spaces.',
      'Riemann Surface': 'I analyze complex relationships and multi-valued logical functions.'
    };

    if (manifoldExamples[metadata.manifoldType]) {
      examples.push(manifoldExamples[metadata.manifoldType]);
    }

    return examples.length > 0 ? examples.slice(0, 3) : [`I process information through ${metadata.manifoldType} cognitive patterns.`];
  };

  const formatDate = (dateString: string) => {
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
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <RefreshCw className="animate-spin text-indigo-600 mb-4 mx-auto" size={32} />
          <p className="text-stone-600">Auto-generating mind page...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6 lg:p-8">
        <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center">
          <p className="text-red-700 mb-4">{error}</p>
          <button 
            onClick={generatePage}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry Generation
          </button>
        </div>
      </div>
    );
  }

  if (!pageData) {
    return (
      <div className="max-w-4xl mx-auto p-6 lg:p-8">
        <div className="text-center text-stone-600">
          <p>No page data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8">
      {/* Auto-generated badge */}
      <div className="mb-4 text-center">
        <span className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
          <Zap size={14} />
          Auto-generated from Registry
        </span>
      </div>

      <header className="mb-8">
        <h1 className="text-4xl font-bold text-stone-900 mb-4 tracking-tight">{pageData.name}</h1>
        <div className="flex flex-wrap items-center gap-4 text-stone-600">
          <span className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-2xl text-sm font-semibold">
            {pageData.manifoldType}
          </span>
          <div className="flex items-center gap-2">
            <Calendar size={18} />
            <span className="font-medium">Emerged {pageData.dateOfEmergence}</span>
          </div>
        </div>
        
        {/* Capabilities Tags */}
        <div className="flex flex-wrap gap-2 mt-4">
          {pageData.capabilities.map((capability: string, index: number) => (
            <span 
              key={index}
              className="bg-stone-100 text-stone-700 px-3 py-1 rounded-full text-xs font-medium"
            >
              {capability}
            </span>
          ))}
        </div>
      </header>

      <div className="space-y-8">
        {/* Description */}
        <section className="bg-white rounded-3xl shadow-soft p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <User className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Overview</h2>
          </div>
          <p className="text-stone-700 leading-relaxed">{pageData.description}</p>
        </section>

        {/* Personality */}
        <section className="bg-white rounded-3xl shadow-soft p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <MessageCircle className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Personality & Purpose</h2>
          </div>
          <p className="text-stone-700 leading-relaxed">{pageData.personality}</p>
        </section>

        {/* Information Processing */}
        <section className="bg-white rounded-3xl shadow-soft p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <Cpu className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Information Processing</h2>
          </div>
          <p className="text-stone-700 leading-relaxed">{pageData.processing}</p>
        </section>

        {/* Example Interactions */}
        <section className="bg-white rounded-3xl shadow-soft p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <Database className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Example Interactions</h2>
          </div>
          <div className="space-y-4">
            {pageData.interactions.map((interaction: string, index: number) => (
              <div key={index} className="bg-stone-50 rounded-2xl p-4 border-l-4 border-indigo-200">
                <p className="text-stone-700 italic leading-relaxed">"{interaction}"</p>
              </div>
            ))}
          </div>
        </section>

        {/* Manifold Information */}
        <section className="bg-gradient-to-r from-indigo-50 to-stone-50 rounded-3xl shadow-soft p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <Layers className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Manifold Topology: {pageData.manifoldType}</h2>
          </div>
          <p className="text-stone-700 leading-relaxed">
            This Mind operates within a {pageData.manifoldType.toLowerCase()} manifold, which influences how 
            information flows and transforms within this cognitive space. The geometric properties of this 
            manifold shape the Mind's unique approach to processing and understanding reality.
          </p>
        </section>

        {/* Technical Details */}
        <section className="bg-white rounded-3xl shadow-soft p-6">
          <h2 className="text-xl font-bold text-stone-900 mb-6">Technical Details</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Dependencies */}
            {pageData.dependencies.length > 0 && (
              <div>
                <h3 className="font-semibold text-stone-800 mb-3">Dependencies</h3>
                <div className="space-y-2">
                  {pageData.dependencies.map((dep: string, index: number) => (
                    <span 
                      key={index}
                      className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-sm mr-2 mb-2"
                    >
                      {dep}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {/* Tags */}
            {pageData.tags.length > 0 && (
              <div>
                <h3 className="font-semibold text-stone-800 mb-3">Tags</h3>
                <div className="space-y-2">
                  {pageData.tags.map((tag: string, index: number) => (
                    <span 
                      key={index}
                      className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-lg text-sm mr-2 mb-2"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Regeneration Controls */}
        <section className="bg-indigo-50 rounded-3xl p-6 text-center">
          <h3 className="text-lg font-bold text-indigo-800 mb-4">Auto-Generated Content</h3>
          <p className="text-indigo-700 mb-4">
            This page was automatically generated from the mind registry. Content is based on source code analysis 
            and metadata extraction.
          </p>
          <button 
            onClick={generatePage}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 mx-auto"
          >
            <RefreshCw size={16} />
            Regenerate Page
          </button>
        </section>
      </div>
    </div>
  );
}