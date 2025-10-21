import React, { useState, useEffect } from 'react';
import type { Product } from '../types';
import AnalysisMetrics from './AnalysisMetrics';
import ProductVerdict from './ProductVerdict';
import ReviewScorecard from './ReviewScorecard';
import CompetitorReport from './CompetitorReport';
import DataQualityReport from './DataQualityReport';
import XCircleIcon from './icons/XCircleIcon';
import WrenchScrewdriverIcon from './icons/WrenchScrewdriverIcon';
import ArrowPathIcon from './icons/ArrowPathIcon';
import ChartBarIcon from './icons/ChartBarIcon';

interface ResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onProductUpdate: (product: Product) => void;
  onEnhanceProduct: (product: Product, feedback: string) => Promise<void>;
}

const ResultsModal: React.FC<ResultsModalProps> = ({ isOpen, onClose, product, onProductUpdate, onEnhanceProduct }) => {
  const [activeTab, setActiveTab] = useState('review');
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Reset feedback when product changes
  useEffect(() => {
    setFeedback('');
    setActiveTab('review');
  }, [product.id]);

  if (!isOpen || !product.analysisResult) return null;

  const analysis = product.analysisResult;

  const handleEnhanceSubmit = async () => {
    if (!feedback.trim()) return;
    setIsSubmitting(true);
    await onEnhanceProduct(product, feedback);
    setIsSubmitting(false);
    setFeedback('');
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
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-5xl h-[90vh] flex flex-col">
        <header className="p-4 flex items-center justify-between border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-bold text-white">{product.name}</h2>
            {product.isEnhanced && <span className="px-2 py-1 text-xs font-medium text-green-200 bg-green-600 rounded-full">Enhanced</span>}
            <p className="text-sm text-gray-400">/ Analysis Results</p>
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
                seoScore={analysis.seo_metadata?.seo_score ?? 0} 
                category={analysis.product_analysis?.category ?? 'N/A'}
              />

              {analysis.data_quality_metrics && (
                <div className="pt-4 border-t border-gray-700">
                    <h4 className="text-md font-semibold text-gray-300 mb-2 flex items-center">
                        <ChartBarIcon className="w-5 h-5 me-2 text-indigo-400" />
                        Content Quality Report
                    </h4>
                    <DataQualityReport metrics={analysis.data_quality_metrics} />
                </div>
              )}

              <div className="pt-4 border-t border-gray-700">
                  <h4 className="text-md font-semibold text-gray-300 mb-2 flex items-center">
                      <WrenchScrewdriverIcon className="w-5 h-5 me-2 text-indigo-400" />
                      Regenerate with Feedback
                  </h4>
                  <p className="text-xs text-gray-500 mb-2">Request changes to the generated landing page.</p>
                  <div className="space-y-2">
                      <textarea
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          rows={4}
                          className="block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          placeholder="e.g., Change the theme to dark mode."
                          disabled={isSubmitting || product.enhancementLoading}
                      />
                      <button
                          onClick={handleEnhanceSubmit}
                          disabled={!feedback.trim() || isSubmitting || product.enhancementLoading}
                          className="w-full flex justify-center items-center bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-green-500 transition-colors duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
                      >
                          {isSubmitting || product.enhancementLoading ? (
                              <>
                                  <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                                  Regenerating...
                              </>
                          ) : (
                              'Regenerate Page'
                          )}
                      </button>
                  </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="w-3/4 flex flex-col bg-gray-900">
            <div className="p-4 border-b border-gray-700">
                <div className="flex space-x-2">
                    <TabButton tabName="review" label="AI-Generated Review" />
                    <TabButton tabName="competitors" label="Competitor & SEO Report" />
                    <TabButton tabName="preview" label="Landing Page Preview" />
                </div>
            </div>
            <div className="flex-grow overflow-hidden">
                {activeTab === 'review' && analysis.product_analysis && (
                    <div className="p-6 overflow-y-auto h-full">
                        <ProductVerdict analysis={analysis.product_analysis} />
                    </div>
                )}
                {activeTab === 'competitors' && (
                    <div className="p-6 overflow-y-auto h-full">
                        <CompetitorReport
                            competitorAnalysis={analysis.competitor_analysis}
                            seoMetadata={analysis.seo_metadata}
                        />
                    </div>
                )}
                {activeTab === 'preview' && (
                     <iframe
                        key={product.analysisResult.final_output.html_content} // Force re-render on change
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