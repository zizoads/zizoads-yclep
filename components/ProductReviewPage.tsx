import React from 'react';
import type { Product } from '../types';
import PublicHeader from './PublicHeader';
import PublicFooter from './PublicFooter';
import Breadcrumbs from './Breadcrumbs';
import ProductDetailSidebar from './ProductDetailSidebar';

interface ProductReviewPageProps {
  product: Product;
  isAdmin: boolean;
}

const ProductReviewPage: React.FC<ProductReviewPageProps> = ({ product, isAdmin }) => {
  const htmlContent = product.analysisResult?.final_output?.html_content;

  return (
    <div className="flex flex-col min-h-screen bg-gray-900">
      <PublicHeader isAdmin={isAdmin} searchTerm="" onSearchChange={() => {}} />
      <main className="flex-grow">
        {htmlContent ? (
          <div className="container mx-auto p-4 md:p-8">
            <Breadcrumbs product={product} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
              <div className="lg:col-span-2">
                <div className="w-full h-[calc(100vh-200px)] bg-white rounded-lg shadow-lg overflow-hidden">
                    <iframe
                        srcDoc={htmlContent}
                        title={product.name}
                        className="w-full h-full border-0"
                        sandbox="allow-scripts allow-same-origin" // Security best practice
                    />
                </div>
              </div>
              <aside className="lg:col-span-1">
                 <div className="sticky top-24">
                    <ProductDetailSidebar product={product} />
                 </div>
              </aside>
            </div>
          </div>
        ) : (
          <div className="container mx-auto p-4 md:p-8 flex-grow flex items-center justify-center">
            <div className="text-center py-20">
              <h1 className="text-4xl font-bold text-white">Content Not Available</h1>
              <p className="text-gray-400 mt-4">The landing page for this product has not been generated yet.</p>
              <a href="#/site" className="mt-6 inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded">Back to Homepage</a>
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
};

export default ProductReviewPage;