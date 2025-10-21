
import React, { useState, type FC, type SVGProps } from 'react';
import { GoogleGenAI } from '@google/genai';
import { getGeminiClient, runTrendSpottingAgent, generateTrendArticleAgent } from '../services/geminiService';
import type { Article } from '../types';
import { ArticleStatus } from '../types';
import { useNotification } from '../contexts/NotificationContext';

import LightBulbIcon from './icons/LightBulbIcon';
import ArrowPathIcon from './icons/ArrowPathIcon';
import SparklesIcon from './icons/SparklesIcon';
import NewspaperIcon from './icons/NewspaperIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';

interface ContentHubProps {
    articles: Article[];
    setArticles: React.Dispatch<React.SetStateAction<Article[]>>;
}

// FIX: Define a type for the status configuration object to ensure all properties are correctly typed, including the optional 'animate' property.
type StatusConfig = {
    text: string;
    Icon: FC<SVGProps<SVGSVGElement>>;
    color: string;
    animate?: string;
};


const ContentHub: React.FC<ContentHubProps> = ({ articles, setArticles }) => {
    const { showNotification } = useNotification();
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [generatingArticleTopic, setGeneratingArticleTopic] = useState<string | null>(null);

    const handleFindTrends = async () => {
        setIsLoadingSuggestions(true);
        try {
            const ai = getGeminiClient();
            const topics = await runTrendSpottingAgent(ai);
            setSuggestions(topics);
            showNotification('Found new trending topics!', 'success');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Could not fetch trends.";
            showNotification(errorMessage, 'error');
        } finally {
            setIsLoadingSuggestions(false);
        }
    };

    const handleGenerateArticle = async (topic: string) => {
        setGeneratingArticleTopic(topic);
        const newArticle: Article = {
            id: `art_${Date.now()}`,
            topic,
            status: ArticleStatus.PUBLISHING,
            createdAt: Date.now(),
        };
        setArticles(prev => [newArticle, ...prev]);

        try {
            const ai = getGeminiClient();
            const result = await generateTrendArticleAgent(ai, topic);
            setArticles(prev => prev.map(a => 
                a.id === newArticle.id 
                ? { ...a, status: ArticleStatus.PUBLISHED, analysisResult: result } 
                : a
            ));
            showNotification(`Successfully generated article for "${topic}"!`, 'success');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Could not generate article.";
            setArticles(prev => prev.map(a => a.id === newArticle.id ? { ...a, status: ArticleStatus.FAILED } : a));
            showNotification(errorMessage, 'error');
        } finally {
            setGeneratingArticleTopic(null);
        }
    };
    
    const ArticleItem: React.FC<{ article: Article }> = ({ article }) => {
        const statusConfig: Record<ArticleStatus, StatusConfig> = {
            [ArticleStatus.PUBLISHED]: { text: 'Published', Icon: CheckCircleIcon, color: 'text-green-500' },
            [ArticleStatus.PUBLISHING]: { text: 'Generating...', Icon: ArrowPathIcon, color: 'text-indigo-500', animate: 'animate-spin' },
            [ArticleStatus.FAILED]: { text: 'Failed', Icon: XCircleIcon, color: 'text-red-500' },
            [ArticleStatus.DRAFT]: { text: 'Draft', Icon: NewspaperIcon, color: 'text-gray-500' },
        };
        const config = statusConfig[article.status];

        return (
            <div className="bg-white p-4 rounded-lg flex items-center justify-between gap-4 border border-gray-200">
                <div>
                    <p className="font-semibold text-gray-900">{article.analysisResult?.title || article.topic}</p>
                    <p className="text-xs text-gray-500">
                        {new Date(article.createdAt).toLocaleString()}
                    </p>
                </div>
                <div className={`flex items-center space-x-2 text-sm font-medium ${config.color}`}>
                    <config.Icon className={`w-5 h-5 ${config.animate || ''}`} />
                    <span>{config.text}</span>
                </div>
            </div>
        );
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Suggestions Column */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 space-y-4">
                <div className="text-center">
                    <LightBulbIcon className="w-12 h-12 text-yellow-400 mx-auto mb-2" />
                    <h2 className="text-2xl font-bold text-gray-800">Topic Suggestions</h2>
                    <p className="text-sm text-gray-500">Let the AI discover trending topics for you to approve.</p>
                </div>
                <button
                    onClick={handleFindTrends}
                    disabled={isLoadingSuggestions}
                    className="w-full flex justify-center items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_theme(colors.indigo.500/50%)] disabled:bg-gray-400 disabled:cursor-wait"
                >
                    {isLoadingSuggestions ? (
                        <>
                            <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                            Finding Trends...
                        </>
                    ) : (
                        'Find Trending Topics'
                    )}
                </button>
                <div className="space-y-3 pt-4">
                    {suggestions.map((topic, index) => (
                        <div key={index} className="bg-gray-50 p-3 rounded-lg flex items-center justify-between gap-3 border border-gray-200">
                            <p className="text-sm text-gray-700 flex-grow">{topic}</p>
                            <button
                                onClick={() => handleGenerateArticle(topic)}
                                disabled={!!generatingArticleTopic}
                                className="flex-shrink-0 flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-md text-xs transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {generatingArticleTopic === topic ? (
                                    <>
                                        <ArrowPathIcon className="w-4 h-4 animate-spin" />
                                        <span>Generating...</span>
                                    </>
                                ) : (
                                    <>
                                        <SparklesIcon className="w-4 h-4" />
                                        <span>Generate Article</span>
                                    </>
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Articles Column */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
                 <div className="flex items-center gap-3 mb-4">
                    <NewspaperIcon className="w-8 h-8 text-indigo-500" />
                    <h2 className="text-2xl font-bold text-gray-800">Generated Articles</h2>
                </div>
                {articles.length > 0 ? (
                    <div className="space-y-3 h-[60vh] overflow-y-auto pr-2">
                        {articles.map(article => <ArticleItem key={article.id} article={article} />)}
                    </div>
                ) : (
                    <div className="text-center p-12 text-gray-500">
                        <p>No articles generated yet. Find some trending topics and give the AI the green light!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ContentHub;