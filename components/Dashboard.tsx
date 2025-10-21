import React from 'react';
import type { Product } from '../types';
import { ProductAnalysisStatus } from '../types';
import AnalyticsSummary from './AnalyticsSummary';
import ProductForm from './ProductForm';
import ProductList from './ProductList';
import Header from './Header';
import SetupGuide from './SetupGuide';
import ApiKeyWarning from './ApiKeyWarning';

interface DashboardProps {
  products: Product[];
  onAddProduct: (productName: string, affiliateUrl: string) => void;
  onStartAnalysis: (productId: string) => void;
  onViewResults: (product: Product) => void;
  onPublishProduct: (productId: string) => void;
  onDeleteProduct: (product: Product) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ products, onAddProduct, onStartAnalysis, onViewResults, onPublishProduct, onDeleteProduct }) => {
  const publishedCount = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED).length;
  const isApiKeyConfigured = !!process.env.API_KEY;

  return (
    <>
      <Header publishedCount={publishedCount} />
      <main className="container mx-auto p-4 md:p-8">
        <div className="space-y-8">
          <h2 className="text-3xl font-bold text-white tracking-tight">Admin Dashboard</h2>
          {!isApiKeyConfigured && <ApiKeyWarning />}
          <AnalyticsSummary products={products} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <ProductForm onAddProduct={onAddProduct} isApiKeyConfigured={isApiKeyConfigured} />
            </div>
            <div className="lg:col-span-2">
              {products.length === 0 && <SetupGuide />}
              <ProductList 
                products={products} 
                onStartAnalysis={onStartAnalysis} 
                onViewResults={onViewResults}
                onPublishProduct={onPublishProduct}
                onDeleteProduct={onDeleteProduct}
                isApiKeyConfigured={isApiKeyConfigured}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default Dashboard;