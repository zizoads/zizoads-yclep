import React from 'react';
import { useState } from 'react';

interface ProductFormProps {
  onAddProduct: (productName: string, affiliateUrl: string) => void;
  isAiServiceConnected: boolean;
}

const ProductForm: React.FC<ProductFormProps> = ({ onAddProduct, isAiServiceConnected }) => {
  const [productName, setProductName] = useState('');
  const [affiliateUrl, setAffiliateUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (productName.trim() && affiliateUrl.trim()) {
      onAddProduct(productName, affiliateUrl);
      setProductName('');
      setAffiliateUrl('');
    }
  };

  return (
    <div className="bg-gray-800/50 p-6 rounded-lg shadow-lg h-full">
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
          disabled={!isAiServiceConnected}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 transition-colors duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
          title={!isAiServiceConnected ? "Please connect the AI service to enable analysis" : "Start Mastermind analysis"}
        >
          Add & Analyze
        </button>
      </form>
    </div>
  );
};

export default ProductForm;