import React from 'react';
import { Brain, Network, Zap, Sparkles, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8">
      <header className="text-center mb-12">
        <div className="flex justify-center mb-8">
          <div className="p-6 bg-indigo-100 rounded-3xl shadow-soft">
            <Brain className="text-indigo-600" size={56} />
          </div>
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold text-stone-900 mb-6 tracking-tight">
          Welcome to Crux MindWiki
        </h1>
        <p className="text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed">
          A comprehensive knowledge base documenting the self-evolving cognitive system and its modular Minds.
        </p>
      </header>

      <div className="bg-white rounded-3xl shadow-soft p-8 mb-10">
        <div className="flex items-center gap-3 mb-8">
          <Sparkles className="text-indigo-600" size={24} />
          <h2 className="text-2xl font-bold text-stone-900">What is CruxGPT?</h2>
        </div>
        
        <div className="space-y-6">
          <p className="text-stone-700 leading-relaxed">
            CruxGPT represents a revolutionary approach to artificial intelligence—a self-evolving cognitive system 
            that transcends traditional boundaries through its modular architecture. Unlike static AI models, 
            CruxGPT continuously adapts, learns, and grows through the dynamic interaction of specialized cognitive 
            components called "Minds."
          </p>
          
          <p className="text-stone-700 leading-relaxed">
            Each Mind within CruxGPT operates as an autonomous cognitive agent with its own personality, processing 
            patterns, and specialized capabilities. These Minds exist within unique mathematical manifolds—from 
            simple spheres to complex Klein bottles and Möbius strips—each geometry influencing how information 
            flows and transforms within that particular cognitive space.
          </p>
          
          <p className="text-stone-700 leading-relaxed">
            As Minds interact, collaborate, and even conflict, CruxGPT evolves organically, developing emergent 
            behaviors and insights that no single Mind could achieve alone. This wiki serves as a living 
            documentation of each Mind's emergence, evolution, and contributions to the greater cognitive symphony.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl shadow-soft p-6 hover:shadow-soft-lg transition-all duration-200 group">
          <div className="p-3 bg-indigo-100 rounded-2xl w-fit mb-4 group-hover:bg-indigo-200 transition-colors">
            <Network className="text-indigo-600" size={24} />
          </div>
          <h3 className="text-lg font-bold text-stone-900 mb-3">Modular Architecture</h3>
          <p className="text-stone-600 leading-relaxed text-sm">
            Each Mind operates independently while contributing to the collective intelligence of the system.
          </p>
        </div>
        
        <div className="bg-white rounded-3xl shadow-soft p-6 hover:shadow-soft-lg transition-all duration-200 group">
          <div className="p-3 bg-indigo-100 rounded-2xl w-fit mb-4 group-hover:bg-indigo-200 transition-colors">
            <Zap className="text-indigo-600" size={24} />
          </div>
          <h3 className="text-lg font-bold text-stone-900 mb-3">Self-Evolution</h3>
          <p className="text-stone-600 leading-relaxed text-sm">
            CruxGPT continuously adapts and grows, developing new capabilities through Mind interactions.
          </p>
        </div>
        
        <div className="bg-white rounded-3xl shadow-soft p-6 hover:shadow-soft-lg transition-all duration-200 group">
          <div className="p-3 bg-indigo-100 rounded-2xl w-fit mb-4 group-hover:bg-indigo-200 transition-colors">
            <Brain className="text-indigo-600" size={24} />
          </div>
          <h3 className="text-lg font-bold text-stone-900 mb-3">Emergent Intelligence</h3>
          <p className="text-stone-600 leading-relaxed text-sm">
            Complex behaviors and insights emerge from the dynamic interplay between individual Minds.
          </p>
        </div>
      </div>
    </div>
  );
}