import React from 'react';
import type { CompetitorAnalysis, SeoMetadata } from '../types';
import CodeBracketIcon from './icons/CodeBracketIcon';
import GlobeAltIcon from './icons/GlobeAltIcon';
import { useNotification } from '../contexts/NotificationContext';
import SparklesIcon from './icons/SparklesIcon';

interface CompetitorReportProps {
  competitorAnalysis?: CompetitorAnalysis;
  seoMetadata?: SeoMetadata;
}

const InfoCard: React.FC<{ title: string; children: React.ReactNode; icon: React.ReactNode }> = ({ title, children, icon }) => (
    <section className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <span className="text-indigo-500 mr-3">{icon}</span>
            {title}
        </h3>
        {children}
    </section>
);

const CompetitorReport: React.FC<CompetitorReportProps> = ({ competitorAnalysis, seoMetadata }) => {
    const { showNotification } = useNotification();
    
    const copyToClipboard = (text: string, label: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            showNotification(`${label} copied to clipboard!`, 'success');
        }).catch(err => {
            showNotification(`Failed to copy ${label}.`, 'error');
            console.error('Failed to copy text: ', err)
        });
    };

    return (
        <div className="space-y-8 text-gray-600">
            <InfoCard title="SEO Metadata Strategy" icon={<CodeBracketIcon className="w-6 h-6" />}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-500">Meta Title</label>
                        <div className="flex items-center mt-1">
                            <input type="text" readOnly value={seoMetadata?.title ?? ''} className="flex-grow bg-gray-100 border border-gray-300 rounded-l-md shadow-sm py-2 px-3 text-gray-900 sm:text-sm" />
                            <button onClick={() => copyToClipboard(seoMetadata?.title ?? '', 'Meta Title')} className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded-r-md text-sm font-medium text-gray-700">Copy</button>
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-500">Meta Description</label>
                        <div className="flex items-start mt-1">
                             <textarea readOnly rows={3} value={seoMetadata?.meta_description ?? ''} className="flex-grow bg-gray-100 border border-gray-300 rounded-l-md shadow-sm py-2 px-3 text-gray-900 sm:text-sm resize-none" />
                             <button onClick={() => copyToClipboard(seoMetadata?.meta_description ?? '', 'Meta Description')} className="px-3 py-2 h-full bg-gray-200 hover:bg-gray-300 rounded-r-md text-sm font-medium self-stretch text-gray-700">Copy</button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div>
                            <h4 className="text-md font-semibold text-gray-800 mb-2">Primary Keywords</h4>
                            <div className="flex flex-wrap gap-2">
                                {(seoMetadata?.meta_keywords ?? []).map((keyword, index) => (
                                    <span key={index} className="bg-indigo-100 text-indigo-800 text-sm font-medium px-3 py-1.5 rounded-full">
                                        {keyword}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-md font-semibold text-gray-800 mb-2">LSI Keywords</h4>
                            <div className="flex flex-wrap gap-2">
                                {(seoMetadata?.lsi_keywords ?? []).map((keyword, index) => (
                                    <span key={index} className="bg-gray-100 text-gray-800 text-sm font-medium px-3 py-1.5 rounded-full">
                                        {keyword}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                     <div>
                        <h4 className="text-md font-semibold text-gray-800 mb-2">Schema Analysis</h4>
                        <p className="bg-gray-50 p-3 rounded-md border text-sm">{seoMetadata?.schema_analysis ?? 'No schema analysis available.'}</p>
                    </div>
                </div>
            </InfoCard>

            <InfoCard title="Competitor SERP Analysis" icon={<GlobeAltIcon className="w-6 h-6" />}>
                <div className="space-y-6">
                    <div>
                        <h4 className="text-md font-semibold text-gray-800 mb-2">AI Strategy Summary</h4>
                        <p className="bg-gray-50 p-4 rounded-md border-l-4 border-indigo-500 text-sm">{competitorAnalysis?.strategy_summary ?? 'No strategy summary available.'}</p>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h4 className="text-md font-semibold text-gray-800 mb-2">Persuasion Techniques Used by Competitors</h4>
                             <ul className="list-disc list-inside text-sm mt-1 space-y-1">
                                {(competitorAnalysis?.persuasion_techniques ?? []).map((technique, index) => <li key={index}>{technique}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-md font-semibold text-gray-800 mb-2">Competitor Offer Details</h4>
                            <p className="text-sm">{competitorAnalysis?.offer_details ?? 'N/A'}</p>
                        </div>
                    </div>
                    <div>
                        <h4 className="text-md font-semibold text-gray-800 mb-3">Top Competitors</h4>
                        <ul className="space-y-3">
                            {(competitorAnalysis?.top_competitors ?? []).map((competitor, index) => (
                                <li key={index} className="bg-gray-100 p-4 rounded-md">
                                    <a href={competitor.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-600 hover:underline">{competitor.title}</a>
                                    <p className="text-xs text-gray-500 truncate mt-1">{competitor.url}</p>
                                    <div className="mt-2">
                                        <p className="text-sm font-medium text-gray-700">Strengths:</p>
                                        <ul className="list-disc list-inside text-sm mt-1 space-y-1">
                                            {competitor.strengths.map((strength, sIndex) => <li key={sIndex}>{strength}</li>)}
                                        </ul>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </InfoCard>
        </div>
    );
};

export default CompetitorReport;