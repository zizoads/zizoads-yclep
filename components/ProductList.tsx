import React from 'react';
import type { Product } from '../types';
import ProductListItem from './ProductListItem';

interface ProductListProps {
  products: Product[];
  onStartAnalysis: (productId: string) => void;
  onViewResults: (product: Product) => void;
  onPublishProduct: (productId: string) => void;
  onDeleteProduct: (product: Product) => void;
  isApiKeyConfigured: boolean;
}

const ProductList: React.FC<ProductListProps> = ({ products, onStartAnalysis, onViewResults, onPublishProduct, onDeleteProduct, isApiKeyConfigured }) => {
  if (products.length === 0) {
    return null; // The setup guide will be shown instead from the Dashboard component
  }

  return (
    <div className="bg-gray-800/50 p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-semibold mb-4 text-white">Product List</h3>
      <div className="space-y-3">
        {[...products].reverse().map(product => (
          <ProductListItem 
              key={product.id} 
              product={product} 
              onStartAnalysis={onStartAnalysis} 
              onViewResults={onViewResults} 
              onPublishProduct={onPublishProduct}
              onDeleteProduct={onDeleteProduct}
              isApiKeyConfigured={isApiKeyConfigured}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductList;