import React, { useState, useEffect } from 'react';
import { Zap, RefreshCw } from 'lucide-react';

export default function SimplePageGenerator() {
  const [registryData, setRegistryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRegistry();
  }, []);

  const loadRegistry = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/mind-registry.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setRegistryData(data);
    } catch (err) {
      setError(`Failed to load registry: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <RefreshCw className="animate-spin text-indigo-600 mb-4 mx-auto" size={32} />
          <p className="text-stone-600">Loading mind registry...</p>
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
            onClick={loadRegistry}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  const mindCount = registryData ? Object.keys(registryData).length : 0;

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8">
      <header className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-purple-100 rounded-2xl">
            <Zap className="text-purple-600" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-stone-900 tracking-tight">Simple Page Generator</h1>
        </div>
        <p className="text-stone-600 leading-relaxed max-w-3xl">
          Registry loaded successfully! Found {mindCount} minds in the registry.
        </p>
      </header>

      <div className="bg-white rounded-3xl shadow-soft p-6 mb-8">
        <h2 className="text-xl font-bold text-stone-900 mb-4">Registry Contents</h2>
        
        {registryData && (
          <div className="space-y-4">
            {Object.entries(registryData).map(([mindId, mindData]: [string, any]) => (
              <div key={mindId} className="p-4 bg-stone-50 rounded-2xl">
                <h3 className="font-semibold text-stone-900">{mindData.metadata?.name || mindId}</h3>
                <p className="text-sm text-stone-600 mt-1">
                  {mindData.metadata?.description || 'No description available'}
                </p>
                <div className="flex gap-2 mt-2">
                  <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs">
                    {mindData.metadata?.manifoldType || 'Unknown'}
                  </span>
                  {mindData.metadata?.capabilities?.slice(0, 3).map((cap: string, idx: number) => (
                    <span key={idx} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-green-50 rounded-3xl p-6">
        <h3 className="text-xl font-bold text-green-800 mb-4">Registry Loaded Successfully!</h3>
        <p className="text-green-700">
          The mind registry is now accessible. This confirms that the auto-generation system 
          can read the registry data and process mind metadata.
        </p>
      </div>
    </div>
  );
}