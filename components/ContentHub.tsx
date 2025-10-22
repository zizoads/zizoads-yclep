




import React, { useState, type FC, type SVGProps } from 'react';
// FIX: Updated the import path to use `mastermindService` instead of the empty `geminiService` file.
import { runTrendSpottingAgent, generateTrendArticleAgent } from '../services/mastermindService';
import type { Article } from '../types';
import { ArticleStatus } from '../types';
import { useNotification } from '../contexts/NotificationContext';

import LightBulbIcon from './icons/LightBulbIcon';
import ArrowPathIcon from './icons/ArrowPathIcon';
import SparklesIcon from './icons/SparklesIcon';
import NewspaperIcon from './icons/NewspaperIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';
import CloudArrowUpIcon from './icons/CloudArrowUpIcon';
import CloudArrowDownIcon from './icons/CloudArrowDownIcon';
import TrashIcon from './icons/TrashIcon';
import EyeIcon from './icons/EyeIcon';

interface ContentHubProps {
    articles: Article[];
    setArticles: React.Dispatch<React.SetStateAction<Article[]>>;
    onViewArticle: (article: Article) => void;
}

type StatusConfig = {
    text: string;
    Icon: FC<SVGProps<SVGSVGElement>>;
    color: string;
    animate?: string;
};


const ContentHub: React.FC<ContentHubProps> = ({ articles, setArticles, onViewArticle }) => {
    const { showNotification } = useNotification();
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [generatingArticleTopic, setGeneratingArticleTopic] = useState<string | null>(null);

    const handleFindTrends = async () => {
        setIsLoadingSuggestions(true);
        try {
            const topics = await runTrendSpottingAgent();
            setSuggestions(topics);
            showNotification('Found new trending topics!', 'success');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Could not fetch trends.";
            showNotification(`Error: ${errorMessage}`, 'error');
            console.error("Trend spotting failed:", error);
        } finally {
            setIsLoadingSuggestions(false);
        }
    };

    const handleGenerateArticle = async (topic: string) => {
        setGeneratingArticleTopic(topic);
        const newArticle: Article = {
            id: `article_${Date.now()}`,
            topic: topic,
            status: ArticleStatus.PUBLISHING,
            createdAt: Date.now()
        };
        setArticles(prev => [newArticle, ...prev]);

        try {
            const result = await generateTrendArticleAgent(topic);
            setArticles(prev => prev.map(a =>
                a.id === newArticle.id ? { ...a, status: ArticleStatus.DRAFT, analysisResult: result } : a
            ));
            showNotification(`Draft for "${topic}" created successfully!`, 'success');
        } catch (error) {
            setArticles(prev => prev.map(a =>
                a.id === newArticle.id ? { ...a, status: ArticleStatus.FAILED } : a
            ));
            const errorMessage = error instanceof Error ? error.message : "Could not generate article.";
            showNotification(`Error: ${errorMessage}`, 'error');
            console.error("Article generation failed:", error);
        } finally {
            setGeneratingArticleTopic(null);
        }
    };
    
    const handleTogglePublish = (article: Article) => {
        const newStatus = article.status === ArticleStatus.PUBLISHED ? ArticleStatus.DRAFT : ArticleStatus.PUBLISHED;
        setArticles(prev => prev.map(a => a.id === article.id ? { ...a, status: newStatus } : a));
        showNotification(`Article "${article.analysisResult?.title || article.topic}" has been ${newStatus === ArticleStatus.PUBLISHED ? 'published' : 'reverted to draft'}.`, 'success');
    };
    
    const handleDeleteArticle = (articleId: string) => {
        setArticles(prev => prev.filter(a => a.id !== articleId));
        showNotification('Article deleted successfully.', 'info');
    };

    const AgentCard: React.FC = () => (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
            <div className="flex items-center mb-4">
                <div className="bg-indigo-100 p-3 rounded-full mr-4">
                    <LightBulbIcon className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                    <h3 className="text-xl font-semibold text-gray-900">Content Strategist Agent</h3>
                    <p className="text-sm text-gray-500">Discover and create high-quality, SEO-optimized content.</p>
                </div>
            </div>
            <button
                onClick={handleFindTrends}
                disabled={isLoadingSuggestions}
                className="w-full mt-4 flex justify-center items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_theme(colors.indigo.500/50%)] disabled:bg-indigo-400 disabled:cursor-not-allowed"
            >
                {isLoadingSuggestions ? (
                    <>
                        <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                        Searching for Trends...
                    </>
                ) : (
                    'Find Trending Topics'
                )}
            </button>
        </div>
    );
    
    const SuggestionItem: React.FC<{ topic: string }> = ({ topic }) => {
        const isGenerating = generatingArticleTopic === topic;
        return (
            <div className="bg-gray-50 p-4 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 border border-gray-200">
                <p className="flex-grow font-medium text-gray-700 text-left">{topic}</p>
                <button
                    onClick={() => handleGenerateArticle(topic)}
                    disabled={isGenerating}
                    className="flex-shrink-0 w-full sm:w-auto flex justify-center items-center bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-md text-sm transition-colors disabled:bg-green-400"
                >
                    {isGenerating ? (
                        <>
                            <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                            Generating...
                        </>
                    ) : (
                         <>
                            <SparklesIcon className="w-4 h-4 mr-2" />
                            Write Article
                        </>
                    )}
                </button>
            </div>
        );
    };

    const statusConfig: Record<ArticleStatus, StatusConfig> = {
        [ArticleStatus.DRAFT]: { text: 'Draft', Icon: NewspaperIcon, color: 'text-gray-700 bg-gray-200' },
        [ArticleStatus.PUBLISHING]: { text: 'Generating...', Icon: ArrowPathIcon, color: 'text-indigo-700 bg-indigo-100', animate: 'animate-spin' },
        [ArticleStatus.PUBLISHED]: { text: 'Published', Icon: CheckCircleIcon, color: 'text-green-700 bg-green-100' },
        [ArticleStatus.FAILED]: { text: 'Failed', Icon: XCircleIcon, color: 'text-red-700 bg-red-100' },
    };

    const ArticleItem: React.FC<{ article: Article }> = ({ article }) => {
        const config = statusConfig[article.status];
        const canView = article.status === ArticleStatus.DRAFT || article.status === ArticleStatus.PUBLISHED;

        return (
             <div className="bg-white p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-gray-200 hover:border-indigo-400 transition-colors">
                <div className="flex-grow">
                    <p className="font-semibold text-gray-900">{article.analysisResult?.title || article.topic}</p>
                    <p className="text-xs text-gray-500">Created: {new Date(article.createdAt).toLocaleString()}</p>
                </div>
                 <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                     <span className={`px-3 py-1 text-xs font-medium rounded-full flex items-center justify-center min-w-[90px] ${config.color}`}>
                        <config.Icon className={`w-4 h-4 mr-1.5 ${config.animate || ''}`} />
                        {config.text}
                     </span>
                     <div className="flex items-center gap-2">
                        {canView && (
                            <button onClick={() => onViewArticle(article)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-md" title="View"><EyeIcon className="w-5 h-5"/></button>
                        )}
                        {article.status === ArticleStatus.DRAFT && (
                            <button onClick={() => handleTogglePublish(article)} className="p-2 text-green-600 hover:bg-green-100 rounded-md" title="Publish"><CloudArrowUpIcon className="w-5 h-5"/></button>
                        )}
                         {article.status === ArticleStatus.PUBLISHED && (
                            <button onClick={() => handleTogglePublish(article)} className="p-2 text-yellow-600 hover:bg-yellow-100 rounded-md" title="Unpublish"><CloudArrowDownIcon className="w-5 h-5" /></button>
                        )}
                        <button onClick={() => handleDeleteArticle(article.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-md" title="Delete"><TrashIcon className="w-5 h-5" /></button>
                     </div>
                 </div>
            </div>
        )
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-1 space-y-6">
                <AgentCard />
                {suggestions.length > 0 && (
                     <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
                        <h3 className="text-xl font-semibold mb-4 text-gray-900">Generated Topics</h3>
                        <div className="space-y-3">
                            {suggestions.map(topic => <SuggestionItem key={topic} topic={topic} />)}
                        </div>
                    </div>
                )}
            </div>
            <div className="lg:col-span-2 bg-white rounded-xl shadow-md border border-gray-200">
                <div className="p-4 border-b border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-900">Generated Articles</h3>
                 </div>
                 {articles.length > 0 ? (
                    <div className="p-4 space-y-3">
                        {articles.sort((a,b) => b.createdAt - a.createdAt).map(article => <ArticleItem key={article.id} article={article} />)}
                    </div>
                 ) : (
                    <div className="text-center p-12 text-gray-500">
                        <NewspaperIcon className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                        <h4 className="text-lg font-semibold text-gray-600">No Articles Yet</h4>
                        <p className="text-sm">Use the Content Strategist Agent to discover topics and generate new articles.</p>
                    </div>
                 )}
            </div>
        </div>
    );
};

export default ContentHub;