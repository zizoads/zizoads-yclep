import React from 'react';
import { useState } from 'react';

interface ProductFormProps {
  onAddProduct: (productName: string, affiliateUrl: string) => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ onAddProduct }) => {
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
    <div className="bg-white p-6 rounded-xl shadow-md h-full border border-gray-200">
      <h3 className="text-xl font-semibold mb-4 text-gray-900">Add New Product</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="productName" className="block text-sm font-medium text-gray-600">Product Name</label>
          <input
            type="text"
            id="productName"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className="mt-1 block w-full bg-gray-50 border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="e.g., Smart Home Assistant"
            required
          />
        </div>
        <div>
          <label htmlFor="affiliateUrl" className="block text-sm font-medium text-gray-600">Product/Affiliate URL</label>
          <input
            type="url"
            id="affiliateUrl"
            value={affiliateUrl}
            onChange={(e) => setAffiliateUrl(e.target.value)}
            className="mt-1 block w-full bg-gray-50 border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="https://product-url.com"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_theme(colors.indigo.500/50%)]"
          title="Start Mastermind analysis"
        >
          Add & Analyze
        </button>
      </form>
    </div>
  );
};

export default ProductForm;