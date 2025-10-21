import React from 'react';
import { ProductAnalysisStatus } from '../types';
import MagnifyingGlassIcon from './icons/MagnifyingGlassIcon';

interface DashboardControlsProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterStatus: ProductAnalysisStatus | 'ALL';
  setFilterStatus: (status: ProductAnalysisStatus | 'ALL') => void;
}

const filterOptions: { label: string; value: ProductAnalysisStatus | 'ALL' }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Pending', value: ProductAnalysisStatus.PENDING },
    { label: 'Completed', value: ProductAnalysisStatus.COMPLETED },
    { label: 'Published', value: ProductAnalysisStatus.PUBLISHED },
    { label: 'Failed', value: ProductAnalysisStatus.FAILED },
];

const DashboardControls: React.FC<DashboardControlsProps> = ({ searchTerm, setSearchTerm, filterStatus, setFilterStatus }) => {
  return (
    <div className="bg-gray-800/50 p-4 rounded-lg shadow-lg flex flex-col sm:flex-row items-center gap-4">
      <div className="relative w-full sm:w-auto sm:flex-grow">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 pl-10 pr-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {filterOptions.map(option => (
          <button
            key={option.value}
            onClick={() => setFilterStatus(option.value)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              filterStatus === option.value
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DashboardControls;