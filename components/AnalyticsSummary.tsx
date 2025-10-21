import React from 'react';
import type { Product } from '../types';
import { ProductAnalysisStatus } from '../types';
import RocketLaunchIcon from './icons/RocketLaunchIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import ChartBarIcon from './icons/ChartBarIcon';
import CloudArrowUpIcon from './icons/CloudArrowUpIcon';

interface AnalyticsSummaryProps {
  products: Product[];
}

const statusConfig: Record<ProductAnalysisStatus, { color: string; label: string, shadow: string }> = {
    [ProductAnalysisStatus.PENDING]: { color: 'bg-gray-500', label: 'Pending', shadow: '' },
    [ProductAnalysisStatus.ANALYZING]: { color: 'bg-yellow-500', label: 'Analyzing', shadow: 'shadow-[0_0_8px_theme(colors.yellow.500/50%)]' },
    [ProductAnalysisStatus.COMPLETED]: { color: 'bg-green-500', label: 'Completed', shadow: 'shadow-[0_0_8px_theme(colors.green.500/50%)]' },
    [ProductAnalysisStatus.FAILED]: { color: 'bg-red-500', label: 'Failed', shadow: 'shadow-[0_0_8px_theme(colors.red.500/50%)]' },
    [ProductAnalysisStatus.PUBLISHED]: { color: 'bg-indigo-500', label: 'Published', shadow: 'shadow-[0_0_8px_theme(colors.indigo.500/50%)]' },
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
    
  const StatCard: React.FC<{ title: string; value: string; description: string; icon: React.ReactNode; }> = ({ title, value, description, icon }) => (
    <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg border border-white/10 relative overflow-hidden">
      <div className="absolute -top-2 -right-2 text-gray-700/50">
        {icon}
      </div>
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
            <StatCard title="Total Products" value={totalProducts.toString()} description="Products being tracked" icon={<RocketLaunchIcon className="w-20 h-20" />} />
            <StatCard title="Success Rate" value={`${successRate.toFixed(0)}%`} description={`${successfulAnalyses} successful analyses`} icon={<CheckCircleIcon className="w-20 h-20" />} />
            <StatCard title="Average SEO" value={avgSeoScore > 0 ? avgSeoScore.toFixed(0) : 'N/A'} description="Avg. score for completed" icon={<ChartBarIcon className="w-20 h-20" />} />
            <StatCard title="Published" value={`${products.filter(p=>p.status === ProductAnalysisStatus.PUBLISHED).length}`} description="Live on public site" icon={<CloudArrowUpIcon className="w-20 h-20" />} />
        </div>
        <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4">Product Status Overview</h3>
            <div className="space-y-3">
                {Object.entries(statusConfig).map(([status, config]) => {
                    const count = statusCounts[status as ProductAnalysisStatus] || 0;
                    const percentage = totalProducts > 0 ? (count / totalProducts) * 100 : 0;
                    return (
                        <div key={status} className="flex items-center group">
                            <span className="text-right text-sm text-gray-400 w-24 pr-4">{config.label}</span>
                            <div className="flex-1 bg-gray-700/50 rounded-full h-4 relative">
                                <div 
                                    className={`${config.color} h-4 rounded-full flex items-center justify-end pr-2 transition-all duration-500 ease-out ${config.shadow}`}
                                    style={{ width: `${percentage}%`}}
                                >
                                </div>
                                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white transition-opacity">{count}</span>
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