
import React from 'react';
import type { Article } from '../types';
import ArrowRightIcon from './icons/ArrowRightIcon';

interface ArticleCardProps {
    article: Article;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
    const title = article.analysisResult?.title || article.topic;
    const snippet = article.analysisResult?.html_content
        ? article.analysisResult.html_content.replace(/<[^>]*>?/gm, '').substring(0, 120) + '...'
        : 'Article content is being generated...';
    
    return (
        <div className="group bg-white rounded-lg shadow-md overflow-hidden transform hover:-translate-y-2 transition-all duration-300 border border-gray-200 hover:border-indigo-500 flex flex-col">
            <div className="p-6 flex-grow">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 mb-4 h-16">{snippet}</p>
            </div>
            <div className="p-6 bg-gray-50">
                <a 
                    href={`#/site/blog/${article.id}`}
                    className="inline-flex items-center font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
                >
                    Read Article
                    <ArrowRightIcon className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
            </div>
        </div>
    );
};

export default ArticleCard;
