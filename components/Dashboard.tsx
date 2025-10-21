import React, { useState, useMemo, useEffect } from 'react';
import type { Product, AnalysisStatus, AgentName, ConfirmedAction } from '../types';
import { ProductAnalysisStatus } from '../types';
import Header from './Header';
import AnalyticsSummary from './AnalyticsSummary';
import ProductForm from './ProductForm';
import ProductList from './ProductList';
import AnalysisModal from './AnalysisModal';
import ResultsModal from './ResultsModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import ActionConfirmationModal from './ActionConfirmationModal';
import SetupGuide from './SetupGuide';
import DashboardControls from './DashboardControls';
import { useNotification } from '../contexts/NotificationContext';
import { getMockAnalysisResult } from '../utils/mockData';

interface DashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  publishedCount: number;
}

const Dashboard: React.FC<DashboardProps> = ({ products, setProducts, publishedCount }) => {
  const { showNotification } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<ProductAnalysisStatus | 'ALL'>('ALL');
  
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisStatus | null>(null);
  const [actionType, setActionType] = useState<ConfirmedAction | null>(null);

  const handleProgressUpdate = (productId: string) => (stage: AgentName, status: 'running' | 'completed' | 'failed', error?: string) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const updatedStages = {
          ...p.analysisStatus!.stages,
          [stage]: { status, error }
        };
        const updatedAnalysisStatus = { ...p.analysisStatus!, stages: updatedStages };
        setCurrentAnalysis(updatedAnalysisStatus); // Also update the live modal state
        return { ...p, analysisStatus: updatedAnalysisStatus };
      }
      return p;
    }));
  };

  const handleAddProduct = async (productName: string, affiliateUrl: string) => {
    const newProduct: Product = {
      id: `prod_${Date.now()}`,
      name: productName,
      url: affiliateUrl,
      status: ProductAnalysisStatus.ANALYZING,
      analysisStatus: {
        productName: productName,
        stages: {
          ai_data_harvesting: { status: 'pending' },
          ai_quality_filtering: { status: 'pending' },
          ai_semantic_analysis: { status: 'pending' },
          ai_html_generation: { status: 'pending' },
        },
      },
    };

    setProducts(prev => [newProduct, ...prev]);
    setCurrentAnalysis(newProduct.analysisStatus);
    setIsAnalysisModalOpen(true);
    
    // Simulate the analysis process with shorter delays
    const progressUpdater = handleProgressUpdate(newProduct.id);

    try {
        await new Promise(resolve => setTimeout(resolve, 200));
        progressUpdater('ai_data_harvesting', 'running');
        await new Promise(resolve => setTimeout(resolve, 500));
        progressUpdater('ai_data_harvesting', 'completed');

        progressUpdater('ai_quality_filtering', 'running');
        await new Promise(resolve => setTimeout(resolve, 400));
        progressUpdater('ai_quality_filtering', 'completed');

        progressUpdater('ai_semantic_analysis', 'running');
        await new Promise(resolve => setTimeout(resolve, 500));
        progressUpdater('ai_semantic_analysis', 'completed');

        progressUpdater('ai_html_generation', 'running');
        await new Promise(resolve => setTimeout(resolve, 400));
        progressUpdater('ai_html_generation', 'completed');

        // Generate mock results after the simulation
        const result = getMockAnalysisResult(productName, affiliateUrl);

        setProducts(prev => prev.map(p => p.id === newProduct.id ? { 
            ...p, 
            status: ProductAnalysisStatus.COMPLETED, 
            analysisResult: result, 
            category: result.product_analysis.category 
        } : p));
        showNotification(`Analysis for "${productName}" completed successfully!`, 'success');
    } catch (error) {
        console.error("Simulation error:", error);
        setProducts(prev => prev.map(p => p.id === newProduct.id ? { ...p, status: ProductAnalysisStatus.FAILED } : p));
        showNotification(`Analysis simulation for "${productName}" failed.`, 'error');
    }
  };
  
  const handleEnhanceProduct = async (product: Product, feedback: string) => {
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: true } : p));
    try {
      if (!product.analysisResult) throw new Error("Analysis data is missing.");

      // Simulate enhancement delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Just append feedback to the current HTML for a simple mock effect
      const newHtml = product.analysisResult.final_output.html_content.replace(
          '</body>',
          `<div style="position:fixed; bottom:1rem; right:1rem; background-color: #fefcbf; border-left: 4px solid #facc15; color: #713f12; padding: 1rem; border-radius: 0.5rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);" role="alert">
            <p style="font-weight: bold;">Enhancement Applied</p>
            <p>Feedback Received: "${feedback}"</p>
          </div>
          </body>`
      );
      
      setProducts(prev => prev.map(p => p.id === product.id ? {
        ...p,
        isEnhanced: true,
        enhancementLoading: false,
        analysisResult: {
          ...p.analysisResult!,
          final_output: { html_content: newHtml }
        }
      } : p));
      showNotification("Landing page has been successfully enhanced!", "success");
    } catch (error) {
       showNotification("Failed to enhance the page. Please try again.", "error");
       setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: false } : p));
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [products, searchTerm, filterStatus]);

  // Modal handlers
  const openResults = (product: Product) => { setSelectedProduct(product); setIsResultsModalOpen(true); };
  const closeResults = () => { setSelectedProduct(null); setIsResultsModalOpen(false); };
  const openDelete = (product: Product) => { setSelectedProduct(product); setIsDeleteModalOpen(true); };
  const closeDelete = () => { setSelectedProduct(null); setIsDeleteModalOpen(false); };
  const openAction = (product: Product, type: ConfirmedAction) => { setSelectedProduct(product); setActionType(type); setIsActionModalOpen(true); };
  const closeAction = () => { setSelectedProduct(null); setActionType(null); setIsActionModalOpen(false); };

  const handleDeleteConfirm = () => {
    if (!selectedProduct) return "";
    setProducts(prev => prev.filter(p => p.id !== selectedProduct.id));
    closeDelete();
    return `Product "${selectedProduct.name}" deleted successfully.`;
  };
  
  const handleActionConfirm = () => {
    if (!selectedProduct || !actionType) return "";
    const newStatus = actionType === 'PUBLISH' ? ProductAnalysisStatus.PUBLISHED : ProductAnalysisStatus.COMPLETED;
    setProducts(prev => prev.map(p => p.id === selectedProduct.id ? { ...p, status: newStatus } : p));
    // The modal handles closing itself on success.
    return `Product "${selectedProduct.name}" has been ${actionType.toLowerCase()}ed.`;
  };

  const handleProductUpdate = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  return (
    <div>
      <Header publishedCount={publishedCount} />
      <main className="container mx-auto p-4 md:p-8">
        <AnalyticsSummary products={products} />
        
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <ProductForm onAddProduct={handleAddProduct} />
          </div>
          <div className="lg:col-span-2">
            <div className="mb-4">
              <DashboardControls 
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                filterStatus={filterStatus}
                setFilterStatus={setFilterStatus}
              />
            </div>
            <ProductList 
              products={filteredProducts} 
              onViewResults={openResults} 
              onDelete={openDelete}
              onConfirmAction={openAction}
            />
          </div>
        </div>
        <div className="mt-8">
          <SetupGuide />
        </div>
      </main>

      {/* Modals */}
      {isAnalysisModalOpen && currentAnalysis && (
        <AnalysisModal 
          isOpen={isAnalysisModalOpen}
          onClose={() => setIsAnalysisModalOpen(false)}
          analysisStatus={currentAnalysis}
        />
      )}
      {isResultsModalOpen && selectedProduct && (
        <ResultsModal
          isOpen={isResultsModalOpen}
          onClose={closeResults}
          product={selectedProduct}
          onProductUpdate={handleProductUpdate}
          onEnhanceProduct={handleEnhanceProduct}
        />
      )}
       {isDeleteModalOpen && selectedProduct && (
        <DeleteConfirmationModal
            productName={selectedProduct.name}
            onConfirm={handleDeleteConfirm}
            onCancel={closeDelete}
        />
      )}
       {isActionModalOpen && selectedProduct && actionType && (
        <ActionConfirmationModal
            product={selectedProduct}
            actionType={actionType}
            onConfirm={handleActionConfirm}
            onCancel={closeAction}
        />
      )}
    </div>
  );
};

export default Dashboard;