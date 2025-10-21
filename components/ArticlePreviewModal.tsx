



import React, { useState, useEffect } from 'react';
import type { Article } from '../types';
import XCircleIcon from './icons/XCircleIcon';
import ArticleImprovementAgentTab from './ArticleImprovementAgentTab';

interface ArticlePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  article: Article;
  onGetSuggestions: (article: Article) => Promise<void>;
  onEnhanceArticle: (article: Article, feedback: string) => Promise<void>;
  onEnhanceArticleWithAllSuggestions: (article: Article) => Promise<void>;
}

const ArticlePreviewModal: React.FC<ArticlePreviewModalProps> = ({ isOpen, onClose, article, onGetSuggestions, onEnhanceArticle, onEnhanceArticleWithAllSuggestions }) => {
  const [activeTab, setActiveTab] = useState('preview');
  
  // When suggestions are loaded for the first time, switch to that tab
  useEffect(() => {
    if (article.enhancementSuggestions && !article.suggestionsLoading) {
      setActiveTab('improvements');
    }
  }, [article.enhancementSuggestions, article.suggestionsLoading]);

  // When suggestions are cleared (e.g., after applying all), switch back to preview
  useEffect(() => {
    if (article.enhancementSuggestions?.length === 0) {
      setActiveTab('preview');
    }
  }, [article.enhancementSuggestions]);


  if (!isOpen) return null;

  const analysis = article.analysisResult;

  const TabButton: React.FC<{ tabName: string; label: string }> = ({ tabName, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        activeTab === tabName
          ? 'bg-indigo-600 text-white'
          : 'text-gray-600 hover:bg-gray-200'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[90vh] flex flex-col">
        <header className="p-4 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-bold text-gray-900">{analysis?.title || article.topic}</h2>
            <p className="text-sm text-gray-500">/ Article Tools</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-800">
            <XCircleIcon className="w-8 h-8" />
          </button>
        </header>

        <div className="flex-grow flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-200">
                <div className="flex space-x-2">
                    <TabButton tabName="preview" label="Content Preview" />
                    <TabButton tabName="improvements" label="Improvement Agent" />
                </div>
            </div>
          
            <div className="flex-grow overflow-y-auto bg-gray-100">
                {activeTab === 'preview' && (
                    <iframe
                        key={analysis?.html_content} // Force re-render on change
                        srcDoc={analysis?.html_content || '<p>Content not available.</p>'}
                        title="Article Preview"
                        className="w-full h-full border-0"
                        sandbox="allow-scripts"
                    />
                )}
                {activeTab === 'improvements' && (
                    <ArticleImprovementAgentTab
                        article={article}
                        onGetSuggestions={onGetSuggestions}
                        onEnhanceArticle={onEnhanceArticle}
                        onEnhanceArticleWithAllSuggestions={onEnhanceArticleWithAllSuggestions}
                    />
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ArticlePreviewModal;