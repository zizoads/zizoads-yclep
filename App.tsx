import React from 'react';
import { useState, useEffect, useCallback } from 'react';
import type { Product, AnalysisStatus } from './types';
import { ProductAnalysisStatus } from './types';
import { runComprehensiveAnalysis } from './services/geminiService';
import Dashboard from './components/Dashboard';
import AnalysisModal from './components/AnalysisModal';
import ResultsModal from './components/ResultsModal';
import ErrorBoundary from './components/ErrorBoundary';
import PublicSite from './components/PublicSite';

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
        const savedProducts = localStorage.getItem('yclepProducts');
        if (savedProducts) {
            const parsed = JSON.parse(savedProducts);
            // Ensure we have an array of objects with basic properties to prevent crashes
            if (Array.isArray(parsed)) {
                return parsed.filter(p => 
                    p && typeof p === 'object' && 
                    typeof p.id === 'string' && 
                    typeof p.name === 'string'
                );
            }
        }
        return [];
    } catch (e) {
        console.error("Failed to load or parse products from localStorage. Clearing corrupted data.", e);
        // If parsing fails, the data is corrupt. Clear it to prevent future errors.
        localStorage.removeItem('yclepProducts');
        return [];
    }
  });

  const [isAdmin, setIsAdmin] = useState(false);
  const [isAnalysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [isResultsModalOpen, setResultsModalOpen] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisStatus | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToAnalyze, setProductToAnalyze] = useState<string | null>(null);
  const [route, setRoute] = useState(window.location.hash || '#/site');

  useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === 'true') {
          setIsAdmin(true);
          if (window.location.hash === '' || window.location.hash === '#/') {
            // Redirect admin to dashboard if they land on root
            window.location.hash = '#/admin';
          }
      }

      const handleHashChange = () => {
        setRoute(window.location.hash || '#/site');
      };
      window.addEventListener('hashchange', handleHashChange);
      handleHashChange(); // Initial check
      return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);


  // Effect to sync products with localStorage
  useEffect(() => {
    try {
        localStorage.setItem('yclepProducts', JSON.stringify(products));
        // Sync published products for the separate public site
        const publishedProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);
        localStorage.setItem('publishedProducts', JSON.stringify(publishedProducts));
    } catch (error) {
        console.error("Failed to save products to localStorage", error);
    }
  }, [products]);

  const addProduct = useCallback((productName: string, affiliateUrl: string) => {
    const newProduct: Product = {
      id: self.crypto.randomUUID(),
      name: productName,
      affiliateUrl,
      status: ProductAnalysisStatus.PENDING,
      analysisResult: null,
      category: null,
      isEnhanced: false,
    };
    setProducts(prev => [...prev, newProduct]);
    setProductToAnalyze(newProduct.id);
  }, []);
  
  const startAnalysis = useCallback(async (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product || product.status === ProductAnalysisStatus.ANALYZING) return;
    
    setSelectedProduct(product);
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, status: ProductAnalysisStatus.ANALYZING } : p));

    const analysisStatus: AnalysisStatus = {
      productId,
      productName: product.name,
      stages: {
        'ai_analysis': { status: 'running' },
        'ai_html_generation': { status: 'pending' },
      },
    };
    setCurrentAnalysis(analysisStatus);
    setAnalysisModalOpen(true);

    const onProgress = (stage: 'ai_analysis' | 'ai_html_generation', status: 'running' | 'completed' | 'failed', error?: string) => {
      setCurrentAnalysis(prev => {
        if (!prev) return null;
        
        const newStages = { ...prev.stages, [stage]: { status, error } };

        if (stage === 'ai_analysis' && status === 'completed') {
            newStages['ai_html_generation'] = { status: 'running' };
        }
        
        return { ...prev, stages: newStages };
      });
    };

    try {
      const result = await runComprehensiveAnalysis(product.name, product.affiliateUrl, onProgress);
      
      const completedProduct: Product = { 
        ...product, 
        status: ProductAnalysisStatus.COMPLETED, 
        analysisResult: result,
        category: result.product_analysis.category,
        isEnhanced: false, // Reset on re-analysis
      };
      
      setProducts(prev => prev.map(p => p.id === productId ? completedProduct : p));

      setTimeout(() => {
        setAnalysisModalOpen(false);
        setSelectedProduct(completedProduct);
        setResultsModalOpen(true);
      }, 1000);

    } catch (error) {
      console.error("Analysis failed:", error);
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, status: ProductAnalysisStatus.FAILED } : p));
    }
  }, [products]);

  useEffect(() => {
    if (productToAnalyze && products.some(p => p.id === productToAnalyze)) {
      startAnalysis(productToAnalyze);
      setProductToAnalyze(null);
    }
  }, [productToAnalyze, products, startAnalysis]);

  const publishProduct = useCallback((productId: string) => {
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, status: ProductAnalysisStatus.PUBLISHED } : p));
  }, []);
  
  const viewResults = useCallback((product: Product) => {
    setSelectedProduct(product);
    setResultsModalOpen(true);
  }, []);
  
  const handleUpdateProduct = useCallback((updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    setSelectedProduct(updatedProduct); // Keep the modal's view in sync
  }, []);

  const publishedProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);

  const renderContent = () => {
    if (isAdmin && route.startsWith('#/admin')) {
        return (
            <Dashboard 
                products={products} 
                onAddProduct={addProduct} 
                onStartAnalysis={startAnalysis} 
                onViewResults={viewResults} 
                onPublishProduct={publishProduct}
            />
        );
    }
    
    // Default to public site
    return <PublicSite products={publishedProducts} route={route} isAdmin={isAdmin} />;
  };

  return (
    <ErrorBoundary>
      {renderContent()}
      
      {isAnalysisModalOpen && currentAnalysis && (
        <AnalysisModal 
          isOpen={isAnalysisModalOpen} 
          onClose={() => setAnalysisModalOpen(false)} 
          analysisStatus={currentAnalysis} 
        />
      )}

      {isResultsModalOpen && selectedProduct && selectedProduct.analysisResult && (
        <ResultsModal 
          isOpen={isResultsModalOpen}
          onClose={() => setResultsModalOpen(false)}
          product={selectedProduct}
          onProductUpdate={handleUpdateProduct}
        />
      )}
    </ErrorBoundary>
  );
};

export default App;