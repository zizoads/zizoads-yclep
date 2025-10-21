import React from 'react';

interface AnalysisMetricsProps {
  seoScore: number;
  category: string;
}

const MetricItem: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
    <div className="bg-gray-700/50 p-3 rounded-lg">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-lg font-semibold text-white">{value}</p>
    </div>
);

const AnalysisMetrics: React.FC<AnalysisMetricsProps> = ({ seoScore, category }) => {
  return (
    <div>
        <h4 className="text-md font-semibold text-gray-300 mb-2">Metrics</h4>
        <div className="space-y-2">
            <MetricItem label="Avg. SEO Score" value={seoScore} />
            <MetricItem label="AI-Detected Category" value={category} />
        </div>
    </div>
  );
};

export default AnalysisMetrics;
