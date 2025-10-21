import React from 'react';
import SparklesIcon from './icons/SparklesIcon';
import GlobeAltIcon from './icons/GlobeAltIcon';

interface HeaderProps {
    publishedCount: number;
}

const Header: React.FC<HeaderProps> = ({ publishedCount }) => {
  return (
    <header className="bg-gray-900/60 backdrop-blur-lg border-b border-white/10 sticky top-0 z-20">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <SparklesIcon className="w-8 h-8 text-indigo-400" />
          <h1 className="text-2xl font-bold tracking-tight text-white">
            <span className="text-indigo-400">Y</span>clep 
            <span className="text-sm font-light text-gray-400 ms-2 hidden sm:inline">Admin Dashboard</span>
          </h1>
        </div>
        <a 
            href="#/site"
            className="group relative flex items-center justify-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-semibold transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
            <GlobeAltIcon className="w-5 h-5 transition-transform duration-300 group-hover:rotate-6" />
            <span>View Public Site</span>
            <span className={`absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-gray-800 transition-all ${publishedCount > 0 ? 'bg-green-500 scale-100' : 'bg-gray-500 scale-90'}`}>
                {publishedCount}
            </span>
        </a>
      </div>
    </header>
  );
};

export default Header;