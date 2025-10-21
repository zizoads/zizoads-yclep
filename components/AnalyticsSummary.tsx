import React from 'react';
import type { Product } from '../types';
import { ProductAnalysisStatus } from '../types';

interface AnalyticsSummaryProps {
  products: Product[];
}

const statusConfig: Record<ProductAnalysisStatus, { color: string; label: string }> = {
    [ProductAnalysisStatus.PENDING]: { color: 'bg-gray-500', label: 'Pending' },
    [ProductAnalysisStatus.ANALYZING]: { color: 'bg-yellow-500', label: 'Analyzing' },
    [ProductAnalysisStatus.COMPLETED]: { color: 'bg-green-500', label: 'Completed' },
    [ProductAnalysisStatus.FAILED]: { color: 'bg-red-500', label: 'Failed' },
    [ProductAnalysisStatus.PUBLISHED]: { color: 'bg-indigo-500', label: 'Published' },
};


const AnalyticsSummary: React.FC<AnalyticsSummaryProps> = ({ products }) => {
  const totalProducts = products.length;
  const completedCount = products.filter(p => p.status === ProductAnalysisStatus.COMPLETED || p.status === ProductAnalysisStatus.PUBLISHED).length;
  const failedCount = products.filter(p => p.status === ProductAnalysisStatus.FAILED).length;
  const successfulAnalyses = completedCount;
  const totalAnalysesAttempted = successfulAnalyses + failedCount;
  const successRate = totalAnalysesAttempted > 0 ? (successfulAnalyses / totalAnalysesAttempted) * 100 : 0;

  const avgSeoScore = successfulAnalyses > 0
    ? products
        .filter(p => p.analysisResult && (p.status === ProductAnalysisStatus.COMPLETED || p.status === ProductAnalysisStatus.PUBLISHED))
        .reduce((acc, p) => acc + (p.analysisResult?.seo_metadata?.seo_score || 0), 0) / successfulAnalyses
    : 0;
    
  const StatCard: React.FC<{ title: string; value: string; description: string }> = ({ title, value, description }) => (
    <div className="bg-gray-800/50 p-6 rounded-lg shadow-lg">
      <p className="text-sm font-medium text-gray-400">{title}</p>
      <p className="mt-1 text-3xl md:text-4xl font-semibold text-white">{value}</p>
      <p className="text-xs text-gray-500 mt-2">{description}</p>
    </div>
  );

  const statusCounts = products.reduce((acc, product) => {
    acc[product.status] = (acc[product.status] || 0) + 1;
    return acc;
  }, {} as Record<ProductAnalysisStatus, number>);

  // FIX: Cast Object.values to number[] to satisfy stricter TypeScript rules for spread operator.
  const maxCount = Math.max(...(Object.values(statusCounts) as number[]), 1); // Avoid division by zero


  return (
    <div>
        <h2 className="text-2xl font-semibold mb-4 text-gray-200">Platform Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <StatCard title="Total Products" value={totalProducts.toString()} description="Products being tracked" />
            <StatCard title="Success Rate" value={`${successRate.toFixed(0)}%`} description={`${successfulAnalyses} successful analyses`} />
            <StatCard title="Average SEO" value={avgSeoScore > 0 ? avgSeoScore.toFixed(0) : 'N/A'} description="Avg. score for completed" />
            <StatCard title="Published" value={`${products.filter(p=>p.status === ProductAnalysisStatus.PUBLISHED).length}`} description="Live on public site" />
        </div>
        <div className="bg-gray-800/50 p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Product Status Overview</h3>
            <div className="space-y-3">
                {Object.entries(statusConfig).map(([status, config]) => {
                    const count = statusCounts[status as ProductAnalysisStatus] || 0;
                    const percentage = (count / maxCount) * 100;
                    return (
                        <div key={status} className="flex items-center group">
                            <span className="text-right text-xs text-gray-400 w-20 pr-4">{config.label}</span>
                            <div className="flex-1 bg-gray-700 rounded-full h-6">
                                <div 
                                    className={`${config.color} h-6 rounded-full flex items-center justify-end pr-2 transition-all duration-500 ease-out`}
                                    style={{ width: `${percentage}%`}}
                                >
                                     <span className="text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity">{count}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    </div>
  );
};

export default AnalyticsSummary;