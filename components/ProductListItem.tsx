import React from 'react';
import type { Product, ConfirmedAction } from '../types';
import { ProductAnalysisStatus } from '../types';
import EyeIcon from './icons/EyeIcon';
import TrashIcon from './icons/TrashIcon';
import CloudArrowUpIcon from './icons/CloudArrowUpIcon';
import CloudArrowDownIcon from './icons/CloudArrowDownIcon';
import PlayCircleIcon from './icons/PlayCircleIcon';
import ArrowPathIcon from './icons/ArrowPathIcon';
import SparklesIcon from './icons/SparklesIcon';

interface ProductListItemProps {
  product: Product;
  onViewResults: () => void;
  onDelete: () => void;
  onConfirmAction: (action: ConfirmedAction) => void;
  onGetSuggestions: () => void;
}

const statusConfig = {
    [ProductAnalysisStatus.PENDING]: { text: 'Pending', color: 'text-gray-600', bg: 'bg-gray-200' },
    [ProductAnalysisStatus.ANALYZING]: { text: 'Analyzing...', color: 'text-yellow-800', bg: 'bg-yellow-100' },
    [ProductAnalysisStatus.COMPLETED]: { text: 'Completed', color: 'text-green-800', bg: 'bg-green-100' },
    [ProductAnalysisStatus.FAILED]: { text: 'Failed', color: 'text-red-800', bg: 'bg-red-100' },
    [ProductAnalysisStatus.PUBLISHED]: { text: 'Published', color: 'text-indigo-800', bg: 'bg-indigo-100' },
};

const ProductListItem: React.FC<ProductListItemProps> = ({ product, onViewResults, onDelete, onConfirmAction, onGetSuggestions }) => {
  const { text, color, bg } = statusConfig[product.status];
  const isAnalyzed = product.status === ProductAnalysisStatus.COMPLETED || product.status === ProductAnalysisStatus.PUBLISHED;

  const ActionButton: React.FC<{ onClick: () => void; icon: React.ReactNode; label: string; className?: string, disabled?: boolean }> = ({ onClick, icon, label, className = '', disabled = false }) => (
    <button
      onClick={onClick}
      title={label}
      disabled={disabled}
      className={`p-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {icon}
    </button>
  );

  return (
    <div className="bg-white p-4 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 hover:bg-gray-50 transition-colors border border-gray-200 hover:border-indigo-400">
      <div className="flex-grow w-full sm:w-auto">
        <p className="font-semibold text-gray-900">{product.name}</p>
        <a href={product.url} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline truncate">
          {product.url}
        </a>
      </div>
      <div className="flex items-center gap-4 w-full sm:w-auto justify-between">
        <div className={`px-3 py-1 text-xs font-medium rounded-full ${color} ${bg} flex items-center min-w-[90px] justify-center`}>
          {product.status === ProductAnalysisStatus.ANALYZING && <ArrowPathIcon className="w-4 h-4 inline mr-1 animate-spin" />}
          {text}
        </div>
        <div className="flex items-center gap-2">
          {product.status === ProductAnalysisStatus.PENDING && (
            <ActionButton onClick={() => {}} icon={<PlayCircleIcon className="w-5 h-5" />} label="Start Analysis (Not Implemented)" className="text-gray-400 bg-gray-200" disabled />
          )}

          {isAnalyzed && (
            <>
              {product.suggestionsLoading ? (
                  <div className="p-2 text-indigo-500" title="Getting suggestions...">
                      <ArrowPathIcon className="w-5 h-5 animate-spin" />
                  </div>
              ) : (
                  <ActionButton 
                      onClick={onGetSuggestions} 
                      icon={<SparklesIcon className="w-5 h-5" />} 
                      label="Get Improvement Suggestions" 
                      className="text-indigo-600 hover:bg-indigo-100" 
                  />
              )}
              <ActionButton onClick={onViewResults} icon={<EyeIcon className="w-5 h-5" />} label="View Results" className="text-blue-600 hover:bg-blue-100" />
              {product.status === ProductAnalysisStatus.PUBLISHED ? (
                <ActionButton onClick={() => onConfirmAction('UNPUBLISH')} icon={<CloudArrowDownIcon className="w-5 h-5" />} label="Unpublish" className="text-yellow-600 hover:bg-yellow-100" />
              ) : (
                <ActionButton onClick={() => onConfirmAction('PUBLISH')} icon={<CloudArrowUpIcon className="w-5 h-5" />} label="Publish" className="text-green-600 hover:bg-green-100" />
              )}
            </>
          )}

          <ActionButton onClick={onDelete} icon={<TrashIcon className="w-5 h-5" />} label="Delete" className="text-red-600 hover:bg-red-100" />
        </div>
      </div>
    </div>
  );
};

export default ProductListItem;