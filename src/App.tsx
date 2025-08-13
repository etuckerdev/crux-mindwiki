import React, { useState } from 'react';
import { Menu, X, Brain, Home, Plus, Globe, FileText, Zap } from 'lucide-react';
import HomePage from './components/HomePage';
import MindPage from './components/MindPage';
import NewMindTemplate from './components/NewMindTemplate';
import GlobalRegistry from './components/GlobalRegistry';
import SimplePageGenerator from './components/SimplePageGenerator';
import WorkingAutoMindPage from './components/WorkingAutoMindPage';
import DynamicMindNavigation from './components/DynamicMindNavigation';
import { mindData } from './data/mindData';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const staticNavigationItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'divider1', label: 'divider', icon: null },
    { id: 'seedmind', label: 'SeedMind', icon: Brain },
    { id: 'aimind', label: 'AiMind', icon: Brain },
    { id: 'formatmind', label: 'FormatMind', icon: Brain },
    { id: 'divider2', label: 'divider', icon: null },
    { id: 'template', label: 'Mind Template', icon: FileText },
    { id: 'registry', label: 'Global Registry', icon: Globe },
    { id: 'generator', label: 'Page Generator', icon: Zap },
    { id: 'divider3', label: 'divider', icon: null },
  ];

  const renderPage = () => {
    // Handle dynamic mind pages
    if (currentPage.startsWith('mind-')) {
      const mindId = currentPage.replace('mind-', '');
      return <WorkingAutoMindPage mindId={mindId} />;
    }
    
    // Handle static pages
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'seedmind':
        return <MindPage mind={mindData.seedmind} />;
      case 'aimind':
        return <MindPage mind={mindData.aimind} />;
      case 'formatmind':
        return <MindPage mind={mindData.formatmind} />;
      case 'template':
        return <NewMindTemplate />;
      case 'registry':
        return <GlobalRegistry />;
      case 'generator':
        return <SimplePageGenerator />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-6 left-6 z-50 p-3 bg-white rounded-2xl shadow-soft hover:shadow-soft-lg transition-all duration-200"
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40 w-80 bg-white shadow-soft-xl transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-8 border-b border-stone-200">
            <h1 className="text-xl font-bold text-stone-900 flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-xl">
                <Brain className="text-indigo-600" size={20} />
              </div>
              Crux MindWiki
            </h1>
            <p className="text-sm text-stone-500 mt-2">Self-evolving cognitive system</p>
          </div>
          
          <nav className="flex-1 p-6 overflow-y-auto">
            {/* Static Navigation */}
            <ul className="space-y-1 mb-4">
              {staticNavigationItems.map((item) => {
                if (item.label === 'divider') {
                  return (
                    <li key={item.id} className="py-2">
                      <div className="border-t border-stone-200"></div>
                    </li>
                  );
                }
                
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        setCurrentPage(item.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`
                        w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all duration-200 font-medium
                        ${currentPage === item.id
                          ? 'bg-indigo-50 text-indigo-700 shadow-soft'
                          : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                        }
                      `}
                    >
                      {Icon && <Icon size={18} />}
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
            
            {/* Dynamic Mind Navigation */}
            <div className="border-t border-stone-200 pt-4">
              <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-3 px-4">
                All Minds ({67})
              </h3>
              <DynamicMindNavigation 
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                onMobileMenuClose={() => setIsMobileMenuOpen(false)}
              />
            </div>
          </nav>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black bg-opacity-50"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 lg:ml-0 min-h-screen">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;