
import React from 'react';
import SparklesIcon from './icons/SparklesIcon';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import MagnifyingGlassIcon from './icons/MagnifyingGlassIcon';

interface PublicHeaderProps {
    isAdmin: boolean;
    searchTerm: string;
    onSearchChange: (term: string) => void;
    route: string;
}

const NavLink: React.FC<{ href: string; currentRoute: string; children: React.ReactNode }> = ({ href, currentRoute, children }) => {
    const isActive = href === currentRoute;
    return (
        <a href={href} className={`text-sm font-medium transition-colors ${isActive ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600'}`}>
            {children}
        </a>
    );
};


const PublicHeader: React.FC<PublicHeaderProps> = ({ isAdmin, searchTerm, onSearchChange, route }) => {
  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-md sticky top-0 z-20">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center space-x-8">
            <a href="#/site" className="flex items-center space-x-3 flex-shrink-0">
              <SparklesIcon className="w-8 h-8 text-indigo-500" />
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 hidden sm:block">
                <span className="text-indigo-500">Y</span>clep
              </h1>
            </a>
            <nav className="hidden md:flex items-center space-x-6">
                <NavLink href="#/site" currentRoute={route}>Reviews</NavLink>
                <NavLink href="#/site/blog" currentRoute={route}>Blog</NavLink>
                <NavLink href="#/site/about" currentRoute={route}>About Us</NavLink>
                <NavLink href="#/site/contact" currentRoute={route}>Contact</NavLink>
            </nav>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="relative w-full max-w-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search reviews..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="block w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 pl-10 pr-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
            </div>

            {isAdmin && (
                <a 
                    href="#/admin"
                    className="flex-shrink-0 flex items-center space-x-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-sm text-gray-700 font-medium transition-colors"
                >
                    <ArrowLeftIcon className="w-5 h-5" />
                    <span className="hidden lg:inline">Dashboard</span>
                </a>
            )}
        </div>
      </div>
    </header>
  );
};

export default PublicHeader;