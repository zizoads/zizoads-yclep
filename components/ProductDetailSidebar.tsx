import React from 'react';
import type { Product } from '../types';
import ReviewScorecard from './ReviewScorecard';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';
import ArrowTopRightOnSquareIcon from './icons/ArrowTopRightOnSquareIcon';

interface ProductDetailSidebarProps {
  product: Product;
}

const ProductDetailSidebar: React.FC<ProductDetailSidebarProps> = ({ product }) => {
  const analysis = product.analysisResult?.product_analysis;

  if (!analysis) {
    return (
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <p className="text-gray-400 text-center">Analysis data not available.</p>
      </div>
    );
  }

  return (
    <aside className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-6">
      <section className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">{product.name}</h3>
        <p className="text-sm text-gray-400 capitalize">{analysis.category}</p>
        <div className="mt-4">
            <ReviewScorecard score={analysis.overall_score} />
        </div>
      </section>

      <a
        href={product.url}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
      >
        Check Price & Buy Now
        <ArrowTopRightOnSquareIcon className="w-5 h-5 ml-2" />
      </a>
      
      <section>
          <h4 className="text-lg font-semibold text-green-400 mb-3 flex items-center">
            <CheckCircleIcon className="w-5 h-5 mr-2" /> Pros
          </h4>
          <ul className="space-y-2 list-inside text-sm text-gray-300">
            {analysis.pros.slice(0, 3).map((pro, index) => <li key={index}>- {pro}</li>)}
          </ul>
      </section>

      <section>
          <h4 className="text-lg font-semibold text-red-400 mb-3 flex items-center">
            <XCircleIcon className="w-5 h-5 mr-2" /> Cons
          </h4>
          <ul className="space-y-2 list-inside text-sm text-gray-300">
            {analysis.cons.slice(0, 3).map((con, index) => <li key={index}>- {con}</li>)}
          </ul>
      </section>

       <section>
        <h4 className="text-lg font-semibold text-white mb-3">Key Features</h4>
        <ul className="space-y-2 list-disc list-inside text-sm text-gray-300">
          {analysis.key_features.slice(0, 4).map((feature, index) => <li key={index}>{feature}</li>)}
        </ul>
      </section>

    </aside>
  );
};

export default ProductDetailSidebar;
