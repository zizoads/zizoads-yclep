import React from 'react';
import { useState, useEffect, useCallback } from 'react';
import type { Product, AnalysisStatus, AgentName } from './types';
import { ProductAnalysisStatus } from './types';
import { runComprehensiveAnalysis, enhanceHtmlContent } from './services/geminiService';
import Dashboard from './components/Dashboard';
import AnalysisModal from './components/AnalysisModal';
import ResultsModal from './components/ResultsModal';
import ErrorBoundary from './components/ErrorBoundary';
import PublicSite from './components/PublicSite';
import AdminLogin from './components/AdminLogin';
import DeleteConfirmationModal from './components/DeleteConfirmationModal';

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
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const isApiKeyConfigured = !!process.env.API_KEY;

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
    
    if (isApiKeyConfigured) {
        setProductToAnalyze(newProduct.id);
    } else {
        console.warn("Product added, but analysis skipped: API key not configured.");
    }
  }, [isApiKeyConfigured]);
  
  const startAnalysis = useCallback(async (productId: string) => {
    if (!isApiKeyConfigured) {
        alert("AI Service Not Connected: Please ensure your API key is configured before starting an analysis.");
        return;
    }
      
    const product = products.find(p => p.id === productId);
    if (!product || product.status === ProductAnalysisStatus.ANALYZING) return;
    
    setSelectedProduct(product);
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, status: ProductAnalysisStatus.ANALYZING } : p));

    const analysisStatus: AnalysisStatus = {
      productId,
      productName: product.name,
      stages: {
        'ai_competitor_analysis': { status: 'running' },
        'ai_content_strategy': { status: 'pending' },
        'ai_html_generation': { status: 'pending' },
      },
    };
    setCurrentAnalysis(analysisStatus);
    setAnalysisModalOpen(true);

    const onProgress = (stage: AgentName, status: 'running' | 'completed' | 'failed', error?: string) => {
      setCurrentAnalysis(prev => {
        if (!prev) return null;
        const newStages = JSON.parse(JSON.stringify(prev.stages));
        if (newStages[stage].status !== 'failed') { // Don't overwrite a failed status unless it's another fail
            newStages[stage] = { status, error };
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
  }, [products, isApiKeyConfigured]);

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
  
  const handleDeleteRequest = (product: Product) => {
    setProductToDelete(product);
  };

  const handleConfirmDelete = () => {
      if (!productToDelete) return;
      setProducts(prev => prev.filter(p => p.id !== productToDelete.id));
      setProductToDelete(null);
  };

  const handleCancelDelete = () => {
      setProductToDelete(null);
  };

  const handleEnhanceProduct = useCallback(async (product: Product, feedback: string) => {
    if (!product.analysisResult?.final_output.html_content) {
        console.error("Cannot enhance product without existing HTML content.");
        return;
    }

    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: true } : p));
    setSelectedProduct(p => p && p.id === product.id ? { ...p, enhancementLoading: true } : p);

    try {
        const enhancedHtml = await enhanceHtmlContent(
            product.name,
            product.analysisResult,
            product.analysisResult.final_output.html_content,
            feedback
        );
        
        const updatedProduct: Product = {
            ...product,
            analysisResult: {
                ...product.analysisResult,
                final_output: {
                    ...product.analysisResult.final_output,
                    html_content: enhancedHtml,
                }
            },
            isEnhanced: true,
            enhancementLoading: false,
        };

        handleUpdateProduct(updatedProduct);
        
    } catch (error) {
        console.error("Failed to enhance product:", error);
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: false } : p));
        setSelectedProduct(p => p && p.id === product.id ? { ...p, enhancementLoading: false } : p);
    }
  }, [handleUpdateProduct]);
  
  // Render a blank screen or a loader until the app is hydrated on the client.
  if (!hydrated) {
    return <div className="w-full h-screen bg-gray-900" />;
  }

  const publishedProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);

  const renderContent = () => {
    if (route.startsWith('#/admin')) {
        if (isAdmin) {
            return (
                <Dashboard 
                    products={products} 
                    onAddProduct={addProduct} 
                    onStartAnalysis={startAnalysis} 
                    onViewResults={viewResults} 
                    onPublishProduct={publishProduct}
                    onDeleteProduct={handleDeleteRequest}
                />
            );
        } else {
            return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
        }
    }
    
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
          onEnhanceProduct={handleEnhanceProduct}
        />
      )}

      {productToDelete && (
        <DeleteConfirmationModal
          productName={productToDelete.name}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </ErrorBoundary>
  );
};

export default App;
