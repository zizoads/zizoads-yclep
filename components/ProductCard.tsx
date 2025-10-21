import React from 'react';
import type { Product } from '../types';
import ArrowRightIcon from './icons/ArrowRightIcon';
import ScaleIcon from './icons/ScaleIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface ProductCardProps {
  product: Product;
  onToggleCompare: (product: Product) => void;
  isComparing: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onToggleCompare, isComparing }) => {
  const score = product.analysisResult?.product_analysis?.overall_score ?? 0;

  const getScoreColor = () => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  return (
    <div className={`group bg-gray-800 rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-2 transition-all duration-300 relative border-2 ${isComparing ? 'border-indigo-500 shadow-indigo-500/20' : 'border-transparent hover:border-indigo-600'}`}>
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            {product.category && (
                <span className="text-xs font-bold uppercase text-indigo-400 tracking-wider">{product.category}</span>
            )}
            <h3 className="text-xl font-bold text-white pr-4">{product.name}</h3>
          </div>
          <div className={`flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl ${getScoreColor()} border-4 border-gray-900 transition-transform duration-300 group-hover:scale-110`}>
            {score}
          </div>
        </div>
        <p className="text-sm text-gray-400 mb-6 h-12 overflow-hidden">{product.analysisResult?.product_analysis.summary.substring(0, 100)}...</p>
        
        <div className="flex items-center justify-between mt-4">
            <a 
              href={`#/site/product/${product.id}`}
              className="inline-flex items-center font-semibold text-indigo-400 hover:text-indigo-300 transition-colors group"
            >
              Read Full Review
              <ArrowRightIcon className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
            <button 
                onClick={() => onToggleCompare(product)}
                className={`flex items-center space-x-2 px-3 py-2 text-xs font-semibold rounded-md transition-all duration-200 ${isComparing ? 'bg-indigo-600 text-white ring-2 ring-indigo-400' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}
                >
                {isComparing ? <CheckCircleIcon className="w-4 h-4" /> : <ScaleIcon className="w-4 h-4" />}
                <span>{isComparing ? 'Selected' : 'Compare'}</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;