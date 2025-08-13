import React from 'react';

export default function SimpleAutoPage() {
  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8">
      <h1 className="text-4xl font-bold text-stone-900 mb-8">Auto-Generated Page Test</h1>
      <div className="bg-white rounded-3xl shadow-soft p-6">
        <h2 className="text-xl font-bold text-stone-900 mb-4">Test Page</h2>
        <p className="text-stone-700">
          This is a simple test page to verify the auto-generation system is working.
          If you can see this, the basic routing and component loading is functional.
        </p>
      </div>
    </div>
  );
}