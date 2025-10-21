import React from 'react';
import type { ProductAnalysis } from '../types';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';

interface ProductVerdictProps {
  analysis: ProductAnalysis;
}

const ProductVerdict: React.FC<ProductVerdictProps> = ({ analysis }) => {
  return (
    <div className="space-y-8 text-gray-700">
      <section>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">AI Verdict</h3>
        <p className="bg-gray-100 p-4 rounded-md border-l-4 border-indigo-500">{analysis.verdict}</p>
      </section>

      <section>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Summary</h3>
        <p>{analysis.summary}</p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-xl font-semibold text-green-600 mb-3 flex items-center">
            <CheckCircleIcon className="w-6 h-6 mr-2" /> Pros
          </h3>
          <ul className="space-y-2 list-disc list-inside">
            {analysis.pros.map((pro, index) => <li key={index}>{pro}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-xl font-semibold text-red-600 mb-3 flex items-center">
            <XCircleIcon className="w-6 h-6 mr-2" /> Cons
          </h3>
          <ul className="space-y-2 list-disc list-inside">
            {analysis.cons.map((con, index) => <li key={index}>{con}</li>)}
          </ul>
        </div>
      </section>

      <section>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Key Features</h3>
        <ul className="space-y-2 list-disc list-inside">
          {analysis.key_features.map((feature, index) => <li key={index}>{feature}</li>)}
        </ul>
      </section>

      <section>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Target Audience</h3>
        <div className="flex flex-wrap gap-2">
            {analysis.target_audience.map((audience, index) => (
                <span key={index} className="bg-indigo-100 text-indigo-800 text-sm font-medium px-3 py-1.5 rounded-full">
                    {audience}
                </span>
            ))}
        </div>
      </section>
    </div>
  );
};

export default ProductVerdict;