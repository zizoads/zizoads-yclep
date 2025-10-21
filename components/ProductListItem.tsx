import React from 'react';
import type { Product, ConfirmedAction } from '../types';
import { ProductAnalysisStatus } from '../types';
import EyeIcon from './icons/EyeIcon';
import TrashIcon from './icons/TrashIcon';
import CloudArrowUpIcon from './icons/CloudArrowUpIcon';
import CloudArrowDownIcon from './icons/CloudArrowDownIcon';
import PlayCircleIcon from './icons/PlayCircleIcon';
import ArrowPathIcon from './icons/ArrowPathIcon';

interface ProductListItemProps {
  product: Product;
  onViewResults: () => void;
  onDelete: () => void;
  onConfirmAction: (action: ConfirmedAction) => void;
}

const statusConfig = {
    [ProductAnalysisStatus.PENDING]: { text: 'Pending', color: 'text-gray-400', bg: 'bg-gray-700/80' },
    [ProductAnalysisStatus.ANALYZING]: { text: 'Analyzing...', color: 'text-yellow-300', bg: 'bg-yellow-900/50' },
    [ProductAnalysisStatus.COMPLETED]: { text: 'Completed', color: 'text-green-300', bg: 'bg-green-900/50' },
    [ProductAnalysisStatus.FAILED]: { text: 'Failed', color: 'text-red-300', bg: 'bg-red-900/50' },
    [ProductAnalysisStatus.PUBLISHED]: { text: 'Published', color: 'text-indigo-300', bg: 'bg-indigo-900/50' },
};

const ProductListItem: React.FC<ProductListItemProps> = ({ product, onViewResults, onDelete, onConfirmAction }) => {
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
    <div className="bg-gray-900/50 p-4 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 hover:bg-gray-700/50 transition-colors border border-transparent hover:border-indigo-500/30">
      <div className="flex-grow w-full sm:w-auto">
        <p className="font-semibold text-white">{product.name}</p>
        <a href={product.url} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-400 hover:underline truncate">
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
            <ActionButton onClick={() => {}} icon={<PlayCircleIcon className="w-5 h-5" />} label="Start Analysis (Not Implemented)" className="text-gray-400 bg-gray-600" disabled />
          )}

          {isAnalyzed && (
            <>
              <ActionButton onClick={onViewResults} icon={<EyeIcon className="w-5 h-5" />} label="View Results" className="text-blue-400 hover:bg-blue-900/50" />
              {product.status === ProductAnalysisStatus.PUBLISHED ? (
                <ActionButton onClick={() => onConfirmAction('UNPUBLISH')} icon={<CloudArrowDownIcon className="w-5 h-5" />} label="Unpublish" className="text-yellow-400 hover:bg-yellow-900/50" />
              ) : (
                <ActionButton onClick={() => onConfirmAction('PUBLISH')} icon={<CloudArrowUpIcon className="w-5 h-5" />} label="Publish" className="text-green-400 hover:bg-green-900/50" />
              )}
            </>
          )}

          <ActionButton onClick={onDelete} icon={<TrashIcon className="w-5 h-5" />} label="Delete" className="text-red-400 hover:bg-red-900/50" />
        </div>
      </div>
    </div>
  );
};

export default ProductListItem;