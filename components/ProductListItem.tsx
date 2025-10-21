import React from 'react';
import type { Product } from '../types';
import { ProductAnalysisStatus } from '../types';
import ArrowTopRightOnSquareIcon from './icons/ArrowTopRightOnSquareIcon';
import ArrowDownTrayIcon from './icons/ArrowDownTrayIcon';
import TrashIcon from './icons/TrashIcon';

interface ProductListItemProps {
  product: Product;
  onStartAnalysis: (productId: string) => void;
  onViewResults: (product: Product) => void;
  onPublishProduct: (productId: string) => void;
  onDeleteProduct: (product: Product) => void;
  isApiKeyConfigured: boolean;
}

const ProductListItem: React.FC<ProductListItemProps> = ({ product, onStartAnalysis, onViewResults, onPublishProduct, onDeleteProduct, isApiKeyConfigured }) => {
  const getStatusBadge = () => {
    switch (product.status) {
      case ProductAnalysisStatus.PENDING:
        return <span className="px-2 py-1 text-xs font-medium text-gray-300 bg-gray-600 rounded-full">Pending</span>;
      case ProductAnalysisStatus.ANALYZING:
        return <span className="px-2 py-1 text-xs font-medium text-yellow-200 bg-yellow-600 rounded-full animate-pulse">Analyzing</span>;
      case ProductAnalysisStatus.COMPLETED:
        return <span className="px-2 py-1 text-xs font-medium text-green-200 bg-green-600 rounded-full">Completed</span>;
      case ProductAnalysisStatus.FAILED:
        return <span className="px-2 py-1 text-xs font-medium text-red-200 bg-red-600 rounded-full">Failed</span>;
      case ProductAnalysisStatus.PUBLISHED:
        return <span className="px-2 py-1 text-xs font-medium text-indigo-200 bg-indigo-600 rounded-full">Published</span>;
      default:
        return null;
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent any parent onClick handlers
    if (!product.analysisResult?.final_output?.html_content) return;

    const htmlContent = product.analysisResult.final_output.html_content;
    const filename = `${product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  const renderActions = () => {
    switch (product.status) {
      case ProductAnalysisStatus.PENDING:
        return (
          <button 
            onClick={() => onStartAnalysis(product.id)} 
            className="text-sm font-medium text-indigo-400 hover:text-indigo-300 disabled:text-gray-500 disabled:cursor-not-allowed"
            disabled={!isApiKeyConfigured}
            title={!isApiKeyConfigured ? "AI Service is not configured." : "Start Analysis"}
          >
            Start Analysis
          </button>
        );
      case ProductAnalysisStatus.ANALYZING:
        return <p className="text-sm text-gray-400">Analysis in progress...</p>;
      case ProductAnalysisStatus.COMPLETED:
        return (
          <>
            <button onClick={() => onViewResults(product)} className="text-sm font-medium text-indigo-400 hover:text-indigo-300">
              View Results
            </button>
            <button onClick={() => onPublishProduct(product.id)} className="text-sm font-medium text-green-400 hover:text-green-300">
              Publish
            </button>
          </>
        );
      case ProductAnalysisStatus.FAILED:
        return (
          <button 
            onClick={() => onStartAnalysis(product.id)} 
            className="text-sm font-medium text-red-400 hover:text-red-300 disabled:text-gray-500 disabled:cursor-not-allowed"
            disabled={!isApiKeyConfigured}
            title={!isApiKeyConfigured ? "AI Service is not configured." : "Retry Analysis"}
          >
            Retry Analysis
          </button>
        );
      case ProductAnalysisStatus.PUBLISHED:
        return (
          <>
            <button onClick={() => onViewResults(product)} className="text-sm font-medium text-indigo-400 hover:text-indigo-300">
              View Results
            </button>
             <button onClick={handleDownload} className="inline-flex items-center text-sm font-medium text-gray-300 hover:text-white">
                Download <ArrowDownTrayIcon className="w-4 h-4 ml-1" />
            </button>
            <a href={`#/site/product/${product.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm font-medium text-gray-300 hover:text-white">
              View Public Page <ArrowTopRightOnSquareIcon className="w-4 h-4 ml-1" />
            </a>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-700/50 p-4 rounded-md flex items-center justify-between hover:bg-gray-700 transition-colors">
      <div className="flex items-center space-x-4">
        {getStatusBadge()}
        <div>
          <p className="font-semibold text-white">{product.name}</p>
          <a href={product.affiliateUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-400 hover:text-gray-300 truncate max-w-xs">{product.affiliateUrl}</a>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-4">
            {renderActions()}
        </div>
        <div className="border-l border-gray-600 h-6"></div>
        <button
            onClick={(e) => { e.stopPropagation(); onDeleteProduct(product); }}
            className="text-gray-500 hover:text-red-400 transition-colors p-1 rounded-md"
            title="Delete Product"
        >
            <TrashIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ProductListItem;