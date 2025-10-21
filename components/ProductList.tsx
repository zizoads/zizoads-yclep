import React from 'react';
import type { Product, ConfirmedAction } from '../types';
import ProductListItem from './ProductListItem';
import RocketLaunchIcon from './icons/RocketLaunchIcon';

interface ProductListProps {
  products: Product[];
  onViewResults: (product: Product) => void;
  onDelete: (product: Product) => void;
  onConfirmAction: (product: Product, action: ConfirmedAction) => void;
}

const ProductList: React.FC<ProductListProps> = ({ products, onViewResults, onDelete, onConfirmAction }) => {
  return (
    <div className="bg-gray-800/50 rounded-xl shadow-lg border border-white/10">
      <div className="p-4 border-b border-white/10">
        <h3 className="text-xl font-semibold text-white">Product Pipeline</h3>
      </div>
      {products.length > 0 ? (
        <div className="p-4 space-y-3">
          {products.map(product => (
            <ProductListItem 
              key={product.id} 
              product={product} 
              onViewResults={() => onViewResults(product)}
              onDelete={() => onDelete(product)}
              onConfirmAction={(action) => onConfirmAction(product, action)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center p-12 text-gray-500">
          <RocketLaunchIcon className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h4 className="text-lg font-semibold text-gray-400">No Products Found</h4>
          <p className="text-sm">Add a new product to start the analysis or adjust your filters.</p>
        </div>
      )}
    </div>
  );
};

export default ProductList;