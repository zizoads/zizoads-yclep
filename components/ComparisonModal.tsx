import React from 'react';
import type { Product } from '../types';
import XCircleIcon from './icons/XCircleIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface ComparisonModalProps {
    items: Product[];
    onClose: () => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ items, onClose }) => {
    if (items.length === 0) return null;

    const attributes = [
        { label: 'Overall Score', key: 'overall_score' },
        { label: 'Key Features', key: 'key_features' },
        { label: 'Pros', key: 'pros' },
        { label: 'Cons', key: 'cons' },
    ];
    
    const renderValue = (product: Product, key: string) => {
        const analysis = product.analysisResult?.product_analysis;
        if (!analysis) return <span className="text-gray-500">N/A</span>;
        
        const value = analysis[key as keyof typeof analysis];

        if (key === 'overall_score') {
            const score = value as number;
            const getColor = () => {
                if (score >= 80) return 'text-green-400';
                if (score >= 60) return 'text-yellow-400';
                return 'text-red-400';
            };
            return <span className={`font-bold text-2xl ${getColor()}`}>{value}</span>;
        }

        if (Array.isArray(value)) {
            const icon = key === 'pros' ? <CheckCircleIcon className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" /> : <XCircleIcon className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />;
            return (
                <ul className="space-y-2">
                    {(value as string[]).map((item, index) => <li key={index} className="flex items-start">{icon}{item}</li>)}
                </ul>
            );
        }

        return String(value);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-6xl h-[90vh] flex flex-col">
                <header className="p-4 flex items-center justify-between border-b border-gray-700">
                    <h2 className="text-2xl font-bold text-white">Product Comparison</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <XCircleIcon className="w-8 h-8" />
                    </button>
                </header>
                <div className="flex-grow overflow-auto">
                    <table className="w-full text-sm text-left text-gray-300">
                        <thead className="text-xs text-gray-400 uppercase bg-gray-700/50 sticky top-0">
                            <tr>
                                <th scope="col" className="px-6 py-3 w-1/5">Attribute</th>
                                {items.map(item => (
                                    <th key={item.id} scope="col" className="px-6 py-3">
                                        {item.name}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {attributes.map(attr => (
                                <tr key={attr.key} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700/50">
                                    <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap align-top">
                                        {attr.label}
                                    </th>
                                    {items.map(item => (
                                        <td key={item.id} className="px-6 py-4 align-top">
                                            {renderValue(item, attr.key)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                             <tr className="bg-gray-800">
                                 <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap"></th>
                                 {items.map(item => (
                                     <td key={item.id} className="px-6 py-4">
                                         <a
                                            href={`#/site/product/${item.id}`}
                                            className="font-medium text-indigo-400 hover:underline"
                                          >
                                            View Full Review &rarr;
                                          </a>
                                     </td>
                                 ))}
                             </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ComparisonModal;