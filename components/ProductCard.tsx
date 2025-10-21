import React from 'react';
import type { Product } from '../types';
import ArrowRightIcon from './icons/ArrowRightIcon';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const targetAudience = product.analysisResult?.product_analysis?.target_audience?.[0] || 'A great product for everyone.';
  
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300">
      <div className="p-6">
        <h3 className="text-2xl font-bold text-white mb-2">{product.name}</h3>
        <p className="text-gray-400 mb-4 h-12">{`Ideal for: ${targetAudience}`}</p>
        <a 
          href={`#/site/product/${product.id}`}
          className="inline-flex items-center font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          Read Full Review
          <ArrowRightIcon className="w-5 h-5 ml-2" />
        </a>
      </div>
    </div>
  );
};

export default ProductCard;