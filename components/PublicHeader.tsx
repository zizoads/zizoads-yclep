import React from 'react';
import SparklesIcon from './icons/SparklesIcon';
import ArrowLeftIcon from './icons/ArrowLeftIcon';

interface PublicHeaderProps {
    isAdmin: boolean;
}

const PublicHeader: React.FC<PublicHeaderProps> = ({ isAdmin }) => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <a href="#/site" className="flex items-center space-x-3">
          <SparklesIcon className="w-8 h-8 text-indigo-400" />
          <h1 className="text-2xl font-bold tracking-tight text-white">
            <span className="text-indigo-400">Y</span>clep 
            <span className="text-sm font-light text-gray-400 ms-2 hidden sm:inline">Your Expert Product Guide</span>
          </h1>
        </a>
        {isAdmin && (
            <a 
                href="#/admin"
                className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-md text-sm text-white font-medium transition-colors"
            >
                <ArrowLeftIcon className="w-5 h-5" />
                <span>Go to Dashboard</span>
            </a>
        )}
      </div>
    </header>
  );
};

export default PublicHeader;