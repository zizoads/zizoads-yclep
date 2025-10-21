import React from 'react';
import SparklesIcon from './icons/SparklesIcon';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import MagnifyingGlassIcon from './icons/MagnifyingGlassIcon';

interface PublicHeaderProps {
    isAdmin: boolean;
    searchTerm: string;
    onSearchChange: (term: string) => void;
}

const PublicHeader: React.FC<PublicHeaderProps> = ({ isAdmin, searchTerm, onSearchChange }) => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg sticky top-0 z-20">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
        <a href="#/site" className="flex items-center space-x-3 flex-shrink-0">
          <SparklesIcon className="w-8 h-8 text-indigo-400" />
          <h1 className="text-2xl font-bold tracking-tight text-white hidden sm:block">
            <span className="text-indigo-400">Y</span>clep
          </h1>
        </a>
        
        <div className="relative w-full max-w-lg">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
                type="text"
                placeholder="Search for a product..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="block w-full bg-gray-700/80 border border-gray-600 rounded-md shadow-sm py-2.5 pl-10 pr-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
        </div>

        {isAdmin && (
            <a 
                href="#/admin"
                className="flex-shrink-0 flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-md text-sm text-white font-medium transition-colors"
            >
                <ArrowLeftIcon className="w-5 h-5" />
                <span className="hidden lg:inline">Dashboard</span>
            </a>
        )}
      </div>
    </header>
  );
};

export default PublicHeader;