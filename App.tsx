
import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import PublicSite from './components/PublicSite';
import AdminLogin from './components/AdminLogin';
import { NotificationProvider } from './contexts/NotificationContext';
import Notification from './components/icons/Notification';
import ErrorBoundary from './components/icons/ErrorBoundary';
import type { Product, Article } from './types';
import { ProductAnalysisStatus } from './types';
import ProductReviewPage from './components/ProductReviewPage';
import ApiKeySetup from './components/ApiKeySetup';

const App: React.FC = () => {
  const [route, setRoute] = useState(window.location.hash || '#/site');
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem('isAdmin') === 'true');
  
  const [products, setProducts] = useState<Product[]>(() => {
    const savedProducts = localStorage.getItem('products');
    return savedProducts ? JSON.parse(savedProducts) : [];
  });

  const [articles, setArticles] = useState<Article[]>(() => {
    const savedArticles = localStorage.getItem('articles');
    return savedArticles ? JSON.parse(savedArticles) : [];
  });
  
  // Persist products to localStorage
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  // Persist articles to localStorage
  useEffect(() => {
    localStorage.setItem('articles', JSON.stringify(articles));
  }, [articles]);


  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash || '#/site');
    };
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleLoginSuccess = () => {
    sessionStorage.setItem('isAdmin', 'true');
    setIsAdmin(true);
    window.location.hash = '#/admin';
  };

  const renderContent = () => {
    const publishedProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);

    if (route.startsWith('#/admin')) {
      if (!isAdmin) {
        return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
      }
      return <Dashboard 
        products={products} 
        setProducts={setProducts} 
        articles={articles}
        setArticles={setArticles}
        publishedCount={publishedProducts.length} 
      />;
    }

    const routeParts = route.split('/');
    if (route.startsWith('#/site/product/') && routeParts.length === 4) {
      const productId = routeParts[3];
      const product = products.find(p => p.id === productId);
      return product ? <ProductReviewPage product={product} isAdmin={isAdmin} /> : <div>Product not found</div>;
    }
    
    return <PublicSite 
      products={publishedProducts} 
      articles={articles}
      route={route} 
      isAdmin={isAdmin} 
    />;
  };

  return (
    <ErrorBoundary>
        <NotificationProvider>
          <ApiKeySetup>
            <div 
              className="bg-gray-100 text-gray-800 min-h-screen font-sans"
              style={{ background: 'radial-gradient(ellipse at top, #f9fafb, #e5e7eb)'}}
            >
                {renderContent()}
                <Notification />
            </div>
          </ApiKeySetup>
        </NotificationProvider>
    </ErrorBoundary>
  );
};

export default App;