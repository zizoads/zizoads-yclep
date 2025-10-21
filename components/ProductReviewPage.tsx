
import React from 'react';
import type { Product } from '../types';
import ArrowLeftIcon from './icons/ArrowLeftIcon';

interface ProductReviewPageProps {
  product: Product;
  isAdmin: boolean;
}

const ProductReviewPage: React.FC<ProductReviewPageProps> = ({ product, isAdmin }) => {
  const htmlContent = product.analysisResult?.final_output?.html_content;

  if (!htmlContent) {
    return (
      <div className="flex flex-col min-h-screen bg-white items-center justify-center">
          <div className="text-center p-8">
            <h1 className="text-4xl font-bold text-gray-900">Content Not Available</h1>
            <p className="text-gray-500 mt-4">The landing page for this product has not been generated yet.</p>
            <a href={isAdmin ? "#/admin" : "#/site"} className="mt-6 inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded">
              Back to {isAdmin ? "Dashboard" : "Homepage"}
            </a>
          </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-white relative">
      <iframe
        srcDoc={htmlContent}
        title={product.name}
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin"
      />
      {isAdmin && (
        <a 
            href="#/admin"
            className="fixed top-4 left-4 z-50 flex items-center space-x-2 px-4 py-2 bg-black/60 backdrop-blur-sm hover:bg-black/80 rounded-lg text-sm text-white font-medium transition-colors shadow-lg"
        >
            <ArrowLeftIcon className="w-5 h-5" />
            <span>Back to Dashboard</span>
        </a>
      )}
    </div>
  );
};

export default ProductReviewPage;
