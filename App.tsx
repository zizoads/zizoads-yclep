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
import AdminLogin from './components/AdminLogin';

const App: React.FC = () => {
  const [hydrated, setHydrated] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAnalysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [isResultsModalOpen, setResultsModalOpen] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisStatus | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToAnalyze, setProductToAnalyze] = useState<string | null>(null);
  const [route, setRoute] = useState('');

  // This effect runs only once on the client to perform all browser-specific setup.
  useEffect(() => {
    // 1. Load products from localStorage
    try {
      const savedProducts = localStorage.getItem('yclepProducts');
      if (savedProducts) {
          const parsed = JSON.parse(savedProducts);
          if (Array.isArray(parsed)) {
              setProducts(parsed.filter(p => 
                  p && typeof p === 'object' && 
                  typeof p.id === 'string' && 
                  typeof p.name === 'string'
              ));
          }
      }
    } catch (e) {
      console.error("Failed to load or parse products from localStorage. Clearing corrupted data.", e);
      localStorage.removeItem('yclepProducts');
    }

    // 2. Check for admin status in sessionStorage
    if (sessionStorage.getItem('yclep_isAdmin') === 'true') {
        setIsAdmin(true);
    }
    
    // 3. Set up hash-based routing
    const handleHashChange = () => {
      setRoute(window.location.hash || '#/site');
    };

    handleHashChange(); // Set initial route
    window.addEventListener('hashchange', handleHashChange);
    
    // 4. Signal that hydration is complete and the app can render.
    setHydrated(true);

    // Cleanup listener on component unmount
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []); // Empty dependency array ensures this runs only once on mount in the client


  // Effect to sync products with localStorage whenever they change
  useEffect(() => {
    // Avoids writing to localStorage on first render before hydration
    if (!hydrated) {
        return;
    }
    try {
        localStorage.setItem('yclepProducts', JSON.stringify(products));
        const publishedProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);
        localStorage.setItem('publishedProducts', JSON.stringify(publishedProducts));
    } catch (error) {
        console.error("Failed to save products to localStorage", error);
    }
  }, [products, hydrated]);
  
  const handleLoginSuccess = () => {
    sessionStorage.setItem('yclep_isAdmin', 'true');
    setIsAdmin(true);
    // Explicitly navigate to ensure the component tree updates correctly.
    // This triggers the hashchange listener and provides a clear signal for the app to re-evaluate its state.
    window.location.hash = '#/admin/dashboard';
  };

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
  
  // Render a blank screen or a loader until the app is hydrated on the client.
  // This is the key to preventing build-time crashes.
  if (!hydrated) {
    return <div className="w-full h-screen bg-gray-900" />;
  }

  const publishedProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);

  const renderContent = () => {
    // The check remains the same: any route starting with #/admin is considered an admin route.
    if (route.startsWith('#/admin')) {
        if (isAdmin) {
            return (
                <Dashboard 
                    products={products} 
                    onAddProduct={addProduct} 
                    onStartAnalysis={startAnalysis} 
                    onViewResults={viewResults} 
                    onPublishProduct={publishProduct}
                />
            );
        } else {
            // If not admin, but on an admin route, always show login.
            return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
        }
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