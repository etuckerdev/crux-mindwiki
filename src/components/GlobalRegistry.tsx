import React from 'react';
import { Globe, Clock, AlertCircle } from 'lucide-react';

export default function GlobalRegistry() {
  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-indigo-100 rounded-2xl">
            <Globe className="text-indigo-600" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-stone-900">Global Registry</h1>
        </div>
        <p className="text-stone-600">
          A comprehensive index of all Minds within the Crux system, their relationships, and interaction patterns.
        </p>
      </header>

      <div className="bg-white rounded-3xl shadow-soft p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-slate-100 rounded-3xl">
            <Clock className="text-slate-600" size={48} />
          </div>
        </div>
        
        <h2 className="text-xl font-semibold text-stone-800 mb-4">Coming Soon</h2>
        <p className="text-stone-600 mb-6 max-w-2xl mx-auto">
          The Global Registry is currently under development. This comprehensive system will provide 
          real-time tracking of all Minds, their emergence patterns, interaction networks, and 
          evolutionary relationships within Crux.
        </p>

        <div className="bg-stone-50 rounded-2xl p-6 mb-6">
          <h3 className="font-semibold text-stone-800 mb-4">Planned Features</h3>
          <div className="grid md:grid-cols-2 gap-4 text-left">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-indigo-600 mt-1" size={18} />
              <div>
                <h4 className="font-medium text-stone-800 text-sm">Mind Network Graph</h4>
                <p className="text-sm text-stone-600">Visual representation of Mind interactions and relationships</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <AlertCircle className="text-indigo-600 mt-1" size={18} />
              <div>
                <h4 className="font-medium text-stone-800 text-sm">Emergence Timeline</h4>
                <p className="text-sm text-stone-600">Chronological view of Mind creation and evolution</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <AlertCircle className="text-indigo-600 mt-1" size={18} />
              <div>
                <h4 className="font-medium text-stone-800 text-sm">Manifold Distribution</h4>
                <p className="text-sm text-stone-600">Analysis of manifold types and their cognitive properties</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <AlertCircle className="text-indigo-600 mt-1" size={18} />
              <div>
                <h4 className="font-medium text-stone-800 text-sm">Activity Monitoring</h4>
                <p className="text-sm text-stone-600">Real-time view of Mind interactions and system evolution</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-stone-500 text-sm">
          The registry will be automatically populated as new Minds emerge and existing ones evolve. 
          Check back soon for updates on this exciting feature.
        </p>
      </div>
    </div>
  );
}