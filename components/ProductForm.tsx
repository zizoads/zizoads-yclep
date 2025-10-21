import React from 'react';
import { useState } from 'react';

interface ProductFormProps {
  onAddProduct: (productName: string, affiliateUrl: string) => void;
  isAiServiceConnected: boolean;
  onSelectKey: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ onAddProduct, isAiServiceConnected, onSelectKey }) => {
  const [productName, setProductName] = useState('');
  const [affiliateUrl, setAffiliateUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAiServiceConnected) {
      onSelectKey();
      return;
    }
    if (productName.trim() && affiliateUrl.trim()) {
      onAddProduct(productName, affiliateUrl);
      setProductName('');
      setAffiliateUrl('');
    }
  };

  return (
    <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg h-full border border-white/10">
      <h3 className="text-xl font-semibold mb-4 text-white">Add New Product</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="productName" className="block text-sm font-medium text-gray-300">Product Name</label>
          <input
            type="text"
            id="productName"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="e.g., Smart Home Assistant"
            required
          />
        </div>
        <div>
          <label htmlFor="affiliateUrl" className="block text-sm font-medium text-gray-300">Product/Affiliate URL</label>
          <input
            type="url"
            id="affiliateUrl"
            value={affiliateUrl}
            onChange={(e) => setAffiliateUrl(e.target.value)}
            className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="https://product-url.com"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_theme(colors.indigo.500/50%)]"
          title={!isAiServiceConnected ? "Connect AI Service to start analysis" : "Start Mastermind analysis"}
        >
          Add & Analyze
        </button>
      </form>
    </div>
  );
};

export default ProductForm;