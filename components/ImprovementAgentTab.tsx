import React from 'react';
import type { Product } from '../types';
import SparklesIcon from './icons/SparklesIcon';
import ArrowPathIcon from './icons/ArrowPathIcon';

interface ImprovementAgentTabProps {
    product: Product;
    onGetSuggestions: (product: Product) => Promise<void>;
    onEnhanceProduct: (product: Product, feedback: string) => Promise<void>;
}

const ImprovementAgentTab: React.FC<ImprovementAgentTabProps> = ({ product, onGetSuggestions, onEnhanceProduct }) => {
    
    const handleApplySuggestion = async (suggestion: string) => {
        // This re-uses the enhancement logic, treating the suggestion as feedback
        await onEnhanceProduct(product, suggestion);
    };

    return (
        <div className="p-6 h-full">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 h-full flex flex-col">
                <div className="flex-shrink-0">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2 flex items-center">
                        <SparklesIcon className="w-6 h-6 mr-3 text-indigo-500" />
                        Improvement Agent
                    </h3>
                    <p className="text-gray-500 mb-6">
                        Let our AI agent analyze the current landing page and suggest actionable improvements for SEO and conversion rates.
                    </p>
                </div>

                {!product.enhancementSuggestions && !product.suggestionsLoading && (
                    <div className="flex-grow flex items-center justify-center">
                        <div className="text-center">
                            <button
                                onClick={() => onGetSuggestions(product)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_theme(colors.indigo.500/50%)]"
                            >
                                Analyze for Improvements
                            </button>
                        </div>
                    </div>
                )}
                
                {product.suggestionsLoading && (
                    <div className="flex-grow flex items-center justify-center">
                        <div className="text-center text-indigo-500">
                             <ArrowPathIcon className="w-12 h-12 mx-auto animate-spin mb-4" />
                             <p className="font-semibold">Agent is analyzing...</p>
                        </div>
                    </div>
                )}

                {product.enhancementSuggestions && (
                    <div className="flex-grow space-y-4 overflow-y-auto">
                        {product.enhancementSuggestions.map((suggestion, index) => (
                           <div key={index} className="bg-white p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-gray-200">
                               <p className="flex-grow text-gray-700">
                                   <span className="font-bold text-indigo-600 mr-2">Suggestion {index + 1}:</span>
                                   {suggestion}
                               </p>
                               <button 
                                   onClick={() => handleApplySuggestion(suggestion)}
                                   disabled={product.enhancementLoading}
                                   className="flex-shrink-0 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-md text-sm transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                >
                                   Apply
                               </button>
                           </div>
                        ))}
                         <button
                            onClick={() => onGetSuggestions(product)}
                            disabled={product.suggestionsLoading}
                            className="w-full mt-4 flex justify-center items-center bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                              {product.suggestionsLoading ? (
                                  <>
                                      <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                                      Getting more...
                                  </>
                              ) : (
                                  'Get New Suggestions'
                              )}
                          </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImprovementAgentTab;