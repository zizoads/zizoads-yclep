import React, { useState, useEffect } from 'react';
import type { Product } from '../types';
import AnalysisMetrics from './AnalysisMetrics';
import ProductVerdict from './ProductVerdict';
import ReviewScorecard from './ReviewScorecard';
import XCircleIcon from './icons/XCircleIcon';
import WrenchScrewdriverIcon from './icons/WrenchScrewdriverIcon';

interface ResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onProductUpdate: (product: Product) => void;
}

const ResultsModal: React.FC<ResultsModalProps> = ({ isOpen, onClose, product, onProductUpdate }) => {
  const [activeTab, setActiveTab] = useState('review');
  const [isEnhanced, setIsEnhanced] = useState(product.isEnhanced);

  useEffect(() => {
    setIsEnhanced(product.isEnhanced);
  }, [product.isEnhanced]);

  if (!isOpen || !product.analysisResult) return null;

  const analysis = product.analysisResult;

  const handleEnhanceToggle = () => {
    const newEnhancedState = !isEnhanced;
    setIsEnhanced(newEnhancedState);
    onProductUpdate({ ...product, isEnhanced: newEnhancedState });
  };
  
  const TabButton: React.FC<{ tabName: string; label: string }> = ({ tabName, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        activeTab === tabName
          ? 'bg-indigo-600 text-white'
          : 'text-gray-300 hover:bg-gray-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
        <header className="p-4 flex items-center justify-between border-b border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-white">{product.name}</h2>
            <p className="text-sm text-gray-400">Analysis Results</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XCircleIcon className="w-8 h-8" />
          </button>
        </header>

        <div className="flex-grow flex overflow-hidden">
          {/* Sidebar */}
          <aside className="w-1/4 bg-gray-800/50 p-4 border-r border-gray-700 overflow-y-auto">
            <h3 className="text-lg font-semibold text-white mb-4">Details</h3>
            <div className="space-y-4">
              <ReviewScorecard score={analysis.product_analysis?.overall_score ?? 0} />
              <AnalysisMetrics 
                seoScore={analysis.content_generation?.seo_score ?? 0} 
                category={analysis.product_analysis?.category ?? 'N/A'}
              />
              <div className="pt-4 border-t border-gray-700">
                  <label htmlFor="enhance-toggle" className="flex items-center cursor-pointer">
                      <div className="relative">
                          <input type="checkbox" id="enhance-toggle" className="sr-only" checked={isEnhanced} onChange={handleEnhanceToggle} />
                          <div className="block bg-gray-600 w-14 h-8 rounded-full"></div>
                          <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${isEnhanced ? 'transform translate-x-6 bg-green-400' : ''}`}></div>
                      </div>
                      <div className="ml-3 text-gray-200 font-medium flex items-center">
                          <WrenchScrewdriverIcon className="w-5 h-5 me-2 text-indigo-400" />
                          <span>Enhance Page</span>
                      </div>
                  </label>
                  <p className="text-xs text-gray-500 mt-2">Toggle to apply manual improvements or A/B test variations.</p>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="w-3/4 flex flex-col bg-gray-900">
            <div className="p-4 border-b border-gray-700">
                <div className="flex space-x-2">
                    <TabButton tabName="review" label="AI-Generated Review" />
                    <TabButton tabName="preview" label="Landing Page Preview" />
                </div>
            </div>
            <div className="flex-grow overflow-hidden">
                {activeTab === 'review' && analysis.product_analysis && (
                    <div className="p-6 overflow-y-auto h-full">
                        <ProductVerdict analysis={analysis.product_analysis} />
                    </div>
                )}
                {activeTab === 'preview' && (
                     <iframe
                        srcDoc={analysis.final_output?.html_content ?? ''}
                        title={`${product.name} Preview`}
                        className="w-full h-full border-0"
                    />
                )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ResultsModal;