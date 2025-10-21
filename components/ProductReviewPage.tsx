import React from 'react';
import type { Product } from '../types';
import PublicHeader from './PublicHeader';
import PublicFooter from './PublicFooter';
import ReviewScorecard from './ReviewScorecard';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';
import ArrowTopRightOnSquareIcon from './icons/ArrowTopRightOnSquareIcon';

interface ProductReviewPageProps {
  product: Product;
  isAdmin: boolean;
}

const ProductReviewPage: React.FC<ProductReviewPageProps> = ({ product, isAdmin }) => {
  const analysis = product.analysisResult?.product_analysis;

  if (!analysis) {
    return (
        <div className="flex flex-col min-h-screen">
            <PublicHeader isAdmin={isAdmin} />
            <main className="flex-grow">
                <div className="container mx-auto p-4 md:p-8 flex-grow">
                    <div className="text-center py-20">
                    <h1 className="text-4xl font-bold text-white">Analysis Not Available</h1>
                    <p className="text-gray-400 mt-4">The analysis data for this product could not be loaded.</p>
                    <a href="#/site" className="mt-6 inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded">Back to Homepage</a>
                    </div>
                </div>
            </main>
            <PublicFooter />
        </div>
    );
  }


  return (
    <div className="flex flex-col min-h-screen bg-gray-900 text-gray-200">
      <PublicHeader isAdmin={isAdmin} />
      <main className="flex-grow">
        <div className="container mx-auto px-4 md:px-8 py-12">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <header className="mb-8">
              <p className="text-indigo-400 font-semibold">{analysis.category ?? 'Uncategorized'}</p>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mt-2">{product.name}</h1>
              <p className="mt-4 text-lg text-gray-400">{analysis.summary ?? 'No summary available.'}</p>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                {/* Key Features */}
                <section>
                  <h2 className="text-2xl font-bold text-white border-b border-gray-700 pb-2 mb-4">Key Features</h2>
                  <ul className="space-y-2 list-disc list-inside text-gray-300">
                    {(analysis.key_features || []).map((feature, index) => <li key={index}>{feature}</li>)}
                  </ul>
                </section>
                
                {/* Pros and Cons */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 className="text-xl font-semibold text-green-400 mb-3 flex items-center"><CheckCircleIcon className="w-6 h-6 mr-2" /> Pros</h3>
                        <ul className="space-y-2">
                           {(analysis.pros || []).map((pro, index) => (
                               <li key={index} className="bg-gray-800/50 p-3 rounded-md">{pro}</li>
                           ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-xl font-semibold text-red-400 mb-3 flex items-center"><XCircleIcon className="w-6 h-6 mr-2" /> Cons</h3>
                        <ul className="space-y-2">
                           {(analysis.cons || []).map((con, index) => (
                               <li key={index} className="bg-gray-800/50 p-3 rounded-md">{con}</li>
                           ))}
                        </ul>
                    </div>
                </section>
              </div>

              {/* Sidebar */}
              <aside className="lg:col-span-1 space-y-6">
                  <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-bold text-white mb-4">Overall Score</h3>
                    <ReviewScorecard score={analysis.overall_score ?? 0} />
                    <p className="text-sm text-gray-400 mt-4">{analysis.verdict ?? 'No verdict provided.'}</p>
                    <a 
                        href={product.affiliateUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-md flex items-center justify-center transition-colors"
                    >
                        Check Price
                        <ArrowTopRightOnSquareIcon className="w-5 h-5 ml-2" />
                    </a>
                  </div>
                  <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-bold text-white mb-4">Ideal For</h3>
                    <div className="flex flex-wrap gap-2">
                        {(analysis.target_audience || []).map((audience, index) => (
                            <span key={index} className="bg-gray-700 text-indigo-300 text-xs font-medium px-2.5 py-1.5 rounded-full">
                                {audience}
                            </span>
                        ))}
                    </div>
                  </div>
              </aside>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export default ProductReviewPage;