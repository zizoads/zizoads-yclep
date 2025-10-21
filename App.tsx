import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import PublicSite from './components/icons/PublicSite';
import AdminLogin from './components/AdminLogin';
import { NotificationProvider } from './contexts/NotificationContext';
import Notification from './components/Notification';
import ErrorBoundary from './components/ErrorBoundary';
import type { Product } from './types';
import { ProductAnalysisStatus } from './types';
import { getMockAnalysisResult } from './utils/mockData';


const App: React.FC = () => {
  const [route, setRoute] = useState(window.location.hash || '#/site');
  const [isAdmin, setIsAdmin] = useState(sessionStorage.getItem('isAdmin') === 'true');
  
  // A mock product list. In a real app, this would be fetched from a backend.
  const [products, setProducts] = useState<Product[]>(() => {
    const savedProducts = localStorage.getItem('products');
    return savedProducts ? JSON.parse(savedProducts) : [
      // Some initial data for demonstration
      {
        id: "prod_1",
        name: "QuantumLeap Pro Laptop",
        url: "https://example.com/quantumleap-pro",
        status: ProductAnalysisStatus.PUBLISHED,
        category: 'Electronics',
        isEnhanced: true,
      },
      {
        id: "prod_2",
        name: "EcoFlow Smart Water Bottle",
        url: "https://example.com/ecoflow-bottle",
        status: ProductAnalysisStatus.COMPLETED,
        category: 'Gadgets',
      }
    ].map(p => ({ ...p, analysisResult: getMockAnalysisResult(p.name, p.url) })); // Add mock data to all
  });
  
  // Persist products to localStorage
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);


  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash || '#/site');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleLoginSuccess = () => {
    sessionStorage.setItem('isAdmin', 'true');
    setIsAdmin(true);
    window.location.hash = '#/admin';
  };

  const renderContent = () => {
    if (route.startsWith('#/admin')) {
      if (!isAdmin) {
        return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
      }
      const publishedProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);
      return <Dashboard products={products} setProducts={setProducts} publishedCount={publishedProducts.length} />;
    }
    
    const publicProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);
    return <PublicSite products={publicProducts} route={route} isAdmin={isAdmin} />;
  };

  return (
    <ErrorBoundary>
        <NotificationProvider>
            <div 
              className="bg-gray-900 text-gray-100 min-h-screen font-sans"
              style={{ background: 'radial-gradient(ellipse at top, #1f2937, #111827)'}}
            >
                {renderContent()}
                <Notification />
            </div>
        </NotificationProvider>
    </ErrorBoundary>
  );
};

export default App;