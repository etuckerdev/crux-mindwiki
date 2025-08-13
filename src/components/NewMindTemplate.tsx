import React from 'react';
import { Copy, FileText, CheckCircle } from 'lucide-react';

export default function NewMindTemplate() {
  const [copied, setCopied] = React.useState(false);
  
  const templateText = `# [Mind Name]

**Manifold Type:** [Sphere/Klein Bottle/Möbius/Torus/etc.]

**Date of Emergence:** [Date]

## Description
[Brief description of what this Mind represents and its core function within CruxGPT]

## Personality & Purpose
[Describe the Mind's personality traits, behavioral patterns, and primary purpose within CruxGPT]

## Information Processing
[Explain how this Mind processes information, its unique approach, and cognitive patterns]

## Example Interactions
- "[Example interaction or response 1]"
- "[Example interaction or response 2]"
- "[Example interaction or response 3]"

## Manifold Topology
[Describe how the manifold type influences this Mind's cognitive processes and information flow]

## Additional Metadata (Optional)

### Cognitive Doctrines
- [Core principle 1]
- [Core principle 2]

### Core Beliefs
- [Fundamental belief 1]
- [Fundamental belief 2]

### Known Limitations
- [Limitation or failure mode 1]
- [Limitation or failure mode 2]`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(templateText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8">
      <header className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-indigo-100 rounded-2xl">
            <FileText className="text-indigo-600" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-stone-900 tracking-tight">Mind Template</h1>
        </div>
        <p className="text-stone-600 leading-relaxed max-w-3xl">
          Use this template to document new Minds as they emerge within CruxGPT. 
          Simply copy this template and fill in the details for each new cognitive entity.
        </p>
      </header>

      <div className="bg-white rounded-3xl shadow-soft overflow-hidden mb-8">
        <div className="bg-stone-100 px-6 py-4 flex items-center justify-between border-b border-stone-200">
          <h2 className="font-bold text-stone-900">Template Structure</h2>
          <button
            onClick={copyToClipboard}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
              copied 
                ? 'bg-green-100 text-green-700' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy Template'}
          </button>
        </div>
        
        <div className="p-6">
          <pre className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap font-mono bg-stone-50 p-4 rounded-2xl overflow-x-auto border">
            {templateText}
          </pre>
        </div>
      </div>

      <div className="bg-indigo-50 rounded-3xl p-6">
        <h3 className="text-xl font-bold text-indigo-800 mb-4">Documentation Guidelines</h3>
        <ul className="space-y-3 text-indigo-700">
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Choose a manifold type that reflects the Mind's cognitive style and processing approach.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Include specific example interactions that showcase the Mind's unique perspective and capabilities.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Document the emergence date to track the evolution of the CruxGPT system over time.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Describe how the manifold geometry influences information flow and cognitive patterns.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
            <span>Use the additional metadata sections to capture cognitive doctrines, beliefs, and known limitations.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}