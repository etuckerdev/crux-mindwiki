import React from 'react';
import { Calendar, Cpu, MessageCircle, Layers, User, Database } from 'lucide-react';

interface Mind {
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
}

interface MindPageProps {
  mind: Mind;
}

export default function MindPage({ mind }: MindPageProps) {
  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-stone-900 mb-4 tracking-tight">{mind.name}</h1>
        <div className="flex flex-wrap items-center gap-4 text-stone-600">
          <span className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-2xl text-sm font-semibold">
            {mind.manifoldType}
          </span>
          <div className="flex items-center gap-2">
            <Calendar size={18} />
            <span className="font-medium">Emerged {mind.dateOfEmergence}</span>
          </div>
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
          <p className="text-stone-700 leading-relaxed">{mind.description}</p>
        </section>

        {/* Personality */}
        <section className="bg-white rounded-3xl shadow-soft p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <MessageCircle className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Personality & Purpose</h2>
          </div>
          <p className="text-stone-700 leading-relaxed">{mind.personality}</p>
        </section>

        {/* Information Processing */}
        <section className="bg-white rounded-3xl shadow-soft p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <Cpu className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Information Processing</h2>
          </div>
          <p className="text-stone-700 leading-relaxed">{mind.processing}</p>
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
            {mind.interactions.map((interaction, index) => (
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
            <h2 className="text-xl font-bold text-stone-900">Manifold Topology: {mind.manifoldType}</h2>
          </div>
          <p className="text-stone-700 leading-relaxed">
            This Mind operates within a {mind.manifoldType.toLowerCase()} manifold, which influences how 
            information flows and transforms within this cognitive space. The geometric properties of this 
            manifold shape the Mind's unique approach to processing and understanding reality.
          </p>
        </section>

        {/* Additional Metadata (if available) */}
        {(mind.cognitiveDoctrines || mind.beliefs || mind.knownFailures) && (
          <section className="bg-white rounded-3xl shadow-soft p-6">
            <h2 className="text-xl font-bold text-stone-900 mb-6">Additional Metadata</h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              {mind.cognitiveDoctrines && (
                <div>
                  <h3 className="font-semibold text-stone-800 mb-3">Cognitive Doctrines</h3>
                  <ul className="space-y-2">
                    {mind.cognitiveDoctrines.map((doctrine, index) => (
                      <li key={index} className="text-stone-600 flex items-start gap-2 text-sm">
                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
                        {doctrine}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {mind.beliefs && (
                <div>
                  <h3 className="font-semibold text-stone-800 mb-3">Core Beliefs</h3>
                  <ul className="space-y-2">
                    {mind.beliefs.map((belief, index) => (
                      <li key={index} className="text-stone-600 flex items-start gap-2 text-sm">
                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
                        {belief}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {mind.knownFailures && (
                <div>
                  <h3 className="font-semibold text-stone-800 mb-3">Known Limitations</h3>
                  <ul className="space-y-2">
                    {mind.knownFailures.map((failure, index) => (
                      <li key={index} className="text-stone-600 flex items-start gap-2 text-sm">
                        <span className="w-1.5 h-1.5 bg-red-400 rounded-full mt-2 flex-shrink-0"></span>
                        {failure}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}