import React from 'react';
import type { Product } from '../types';
import ArrowRightIcon from './icons/ArrowRightIcon';
import TrophyIcon from './icons/TrophyIcon';

interface TopRatedProductProps {
  product: Product;
}

const TopRatedProduct: React.FC<TopRatedProductProps> = ({ product }) => {
    const analysis = product.analysisResult?.product_analysis;
    if (!analysis) return null;

    const score = analysis.overall_score;
    const getScoreColor = () => {
        if (score >= 80) return 'text-green-400 border-green-400';
        if (score >= 60) return 'text-yellow-400 border-yellow-400';
        return 'text-red-400 border-red-400';
    };

    return (
        <div className="bg-gray-800/50 rounded-lg shadow-2xl mb-12 p-8 border-2 border-indigo-500/50 flex flex-col md:flex-row items-center gap-8">
            <div className="flex-grow">
                <div className="flex items-center gap-3 mb-2">
                    <TrophyIcon className="w-6 h-6 text-yellow-400" />
                    <h2 className="text-sm font-bold uppercase text-yellow-400 tracking-wider">Top Rated Product</h2>
                </div>
                <h3 className="text-3xl font-extrabold text-white mb-2">{product.name}</h3>
                <p className="text-gray-400 mb-4">{analysis.verdict}</p>
                 <a 
                    href={`#/site/product/${product.id}`}
                    className="inline-flex items-center font-semibold text-indigo-400 hover:text-indigo-300 transition-colors group"
                    >
                    Read Our In-Depth Review
                    <ArrowRightIcon className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
            </div>
            <div className="flex-shrink-0 text-center">
                 <div className={`w-28 h-28 rounded-full flex items-center justify-center border-4 ${getScoreColor()} bg-gray-900`}>
                    <span className="text-4xl font-bold text-white">{score}</span>
                </div>
                <p className="text-gray-400 text-sm mt-2">Overall Score</p>
            </div>
        </div>
    );
};

export default TopRatedProduct;
