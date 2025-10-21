import React from 'react';
import type { Product } from '../types';
import { ProductAnalysisStatus } from '../types';

interface AnalyticsSummaryProps {
  products: Product[];
}

const AnalyticsSummary: React.FC<AnalyticsSummaryProps> = ({ products }) => {
  const totalProducts = products.length;
  const completed = products.filter(p => p.status === ProductAnalysisStatus.COMPLETED).length;
  const failed = products.filter(p => p.status === ProductAnalysisStatus.FAILED).length;
  const successRate = totalProducts > 0 && (completed + failed) > 0 ? (completed / (completed + failed)) * 100 : 0;

  const avgSeoScore = completed > 0
    ? products
        .filter(p => p.analysisResult)
        // FIX: The `seo_score` is nested under `seo_metadata`, not `content_generation`.
        .reduce((acc, p) => acc + (p.analysisResult?.seo_metadata?.seo_score || 0), 0) / completed
    : 0;
    
  const StatCard: React.FC<{ title: string; value: string; description: string }> = ({ title, value, description }) => (
    <div className="bg-gray-800/50 p-6 rounded-lg shadow-lg">
      <p className="text-sm font-medium text-gray-400">{title}</p>
      <p className="mt-1 text-4xl font-semibold text-white">{value}</p>
      <p className="text-xs text-gray-500 mt-2">{description}</p>
    </div>
  );

  return (
    <div>
        <h2 className="text-2xl font-semibold mb-4 text-gray-200">Platform Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Products" value={totalProducts.toString()} description="Products added for analysis" />
            <StatCard title="Success Rate" value={`${successRate.toFixed(0)}%`} description={`${completed} successful analyses`} />
            <StatCard title="Average SEO Score" value={avgSeoScore > 0 ? avgSeoScore.toFixed(0) : 'N/A'} description="Average for completed analyses" />
            <StatCard title="Failed Analyses" value={failed.toString()} description="Analyses that encountered errors" />
        </div>
    </div>
  );
};

export default AnalyticsSummary;