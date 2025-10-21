import React from 'react';
import type { Product } from '../types';

interface LandingPageProps {
  product: Product;
}

const LandingPage: React.FC<LandingPageProps> = ({ product }) => {
  if (!product.analysisResult?.final_output?.html_content) {
    return (
      <div className="container mx-auto p-4 md:p-8">
        <div className="text-center py-20">
            <h2 className="text-2xl font-bold text-white">Content Not Available</h2>
            <p className="text-gray-400">The landing page for this product could not be loaded.</p>
        </div>
      </div>
    );
  }

  // Use an iframe with srcDoc to correctly render a full HTML document.
  // This isolates the content and ensures browsers parse it correctly.
  return (
    <iframe
        srcDoc={product.analysisResult.final_output.html_content}
        title={product.name}
        className="w-full h-screen flex-grow border-0" // Use h-screen to suggest a full height, flex-grow will fill space
    />
  );
};

export default LandingPage;