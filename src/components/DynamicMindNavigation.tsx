import React, { useState, useEffect } from 'react';
import { Brain, Loader } from 'lucide-react';

interface DynamicMindNavigationProps {
  currentPage: string;
  onPageChange: (pageId: string) => void;
  onMobileMenuClose: () => void;
}

export default function DynamicMindNavigation({ 
  currentPage, 
  onPageChange, 
  onMobileMenuClose 
}: DynamicMindNavigationProps) {
  const [minds, setMinds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMinds();
  }, []);

  const loadMinds = async () => {
    try {
      const response = await fetch('/mind-registry.json');
      if (response.ok) {
        const registry = await response.json();
        const mindList = Object.entries(registry).map(([id, data]: [string, any]) => ({
          id,
          name: data.metadata?.name || id,
          manifoldType: data.metadata?.manifoldType || 'Unknown'
        }));
        
        // Sort alphabetically by name
        mindList.sort((a, b) => a.name.localeCompare(b.name));
        setMinds(mindList);
      }
    } catch (error) {
      console.error('Failed to load minds:', error);
    } finally {
      setLoading(false);
    }
  };

  const getManifoldColor = (manifoldType: string) => {
    const colors = {
      'Möbius Strip': 'bg-purple-100 text-purple-700',
      'Klein Bottle': 'bg-blue-100 text-blue-700',
      'Torus': 'bg-green-100 text-green-700',
      'Sphere': 'bg-yellow-100 text-yellow-700',
      'Hyperbolic': 'bg-red-100 text-red-700',
      'Riemann Surface': 'bg-indigo-100 text-indigo-700',
      'Projective Plane': 'bg-pink-100 text-pink-700',
      'Symplectic': 'bg-cyan-100 text-cyan-700',
      'Euclidean': 'bg-gray-100 text-gray-700'
    };
    return colors[manifoldType] || colors['Euclidean'];
  };

  if (loading) {
    return (
      <div className="p-4 text-center">
        <Loader className="animate-spin mx-auto mb-2" size={20} />
        <p className="text-xs text-stone-500">Loading minds...</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {minds.map((mind) => {
        const pageId = `mind-${mind.id}`;
        const isActive = currentPage === pageId;
        
        return (
          <button
            key={mind.id}
            onClick={() => {
              onPageChange(pageId);
              onMobileMenuClose();
            }}
            className={`
              w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all duration-200 text-sm
              ${isActive
                ? 'bg-indigo-50 text-indigo-700 shadow-soft'
                : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }
            `}
          >
            <Brain size={14} />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{mind.name}</div>
              <div className={`text-xs px-2 py-0.5 rounded-full inline-block mt-1 ${getManifoldColor(mind.manifoldType)}`}>
                {mind.manifoldType}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}