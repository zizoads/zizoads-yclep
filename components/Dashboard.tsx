import React, { useState, useEffect, useMemo } from 'react';
// FIX: Changed type-only import to allow ProductAnalysisStatus enum to be used as a value.
import { type Product, type AnalysisStatus, ProductAnalysisStatus, type AgentName, type ConfirmedAction } from '../types';
import { runComprehensiveAnalysis, enhanceHtmlContent, getGeminiClient } from '../services/geminiService';
import { useNotification } from '../contexts/NotificationContext';
import { ANALYSIS_STAGES } from '../constants';

import Header from './Header';
import AnalyticsSummary from './AnalyticsSummary';
import ProductForm from './ProductForm';
import ProductList from './ProductList';
import DashboardControls from './DashboardControls';
import AnalysisModal from './AnalysisModal';
import ResultsModal from './ResultsModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import ActionConfirmationModal from './ActionConfirmationModal';
import SetupGuide from './SetupGuide';

interface DashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  publishedCount: number;
}

const initialAnalysisStatus = (productName: string): AnalysisStatus => ({
    productName,
    stages: ANALYSIS_STAGES.reduce((acc, stage) => {
        acc[stage.agent] = { status: 'pending' };
        return acc;
    }, {} as Record<AgentName, { status: 'pending' | 'running' | 'completed' | 'failed', error?: string }>)
});


const Dashboard: React.FC<DashboardProps> = ({ products, setProducts, publishedCount }) => {
    const { showNotification } = useNotification();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<ProductAnalysisStatus | 'ALL'>('ALL');

    const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
    const [currentAnalysisStatus, setCurrentAnalysisStatus] = useState<AnalysisStatus | null>(null);

    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const [productToConfirmAction, setProductToConfirmAction] = useState<Product | null>(null);
    const [actionToConfirm, setActionToConfirm] = useState<ConfirmedAction | null>(null);
    
    /**
     * Ensures the AI service is connected by checking for a selected API key.
     * If no key is selected, it prompts the user and then polls until the key is confirmed.
     * @returns {Promise<boolean>} - True if the service is ready, false otherwise.
     */
    const ensureAiServiceConnected = async (): Promise<boolean> => {
        if (!window.aistudio) {
            console.warn("AI Studio environment not detected. Assuming API_KEY is set via environment variables.");
            return true;
        }

        try {
            if (await window.aistudio.hasSelectedApiKey()) {
                return true;
            }

            await window.aistudio.openSelectKey();

            // Poll to wait for the key to become available after selection.
            // This is the definitive fix for the race condition.
            const maxWaitTime = 15000; // 15 seconds timeout
            const pollInterval = 500; // 0.5 seconds
            let timeWaited = 0;

            while (timeWaited < maxWaitTime) {
                if (await window.aistudio.hasSelectedApiKey()) {
                    return true; // Key is ready!
                }
                await new Promise(resolve => setTimeout(resolve, pollInterval));
                timeWaited += pollInterval;
            }

            throw new Error("API key selection timed out.");

        } catch (e) {
            console.error("Error connecting to AI service:", e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            showNotification(`Failed to connect AI service: ${errorMessage}`, 'error');
            return false;
        }
    };


    const handleAddProduct = async (productName: string, productUrl: string) => {
        const isConnected = await ensureAiServiceConnected();
        if (!isConnected) {
            showNotification('AI service connection is required to analyze products.', 'error');
            return;
        }

        const newProduct: Product = {
            id: `prod_${Date.now()}`,
            name: productName,
            url: productUrl,
            // FIX: Replaced string literal with enum member to satisfy TypeScript type checking.
            status: ProductAnalysisStatus.ANALYZING,
            analysisStatus: initialAnalysisStatus(productName)
        };

        setProducts(prev => [newProduct, ...prev]);
        setCurrentAnalysisStatus(newProduct.analysisStatus!);
        setIsAnalysisModalOpen(true);

        const onProgress = (stage: AgentName, status: 'running' | 'completed' | 'failed', error?: string) => {
            setCurrentAnalysisStatus(prev => {
                if (!prev || prev.productName !== newProduct.name) return prev;
                const newStages = { ...prev.stages, [stage]: { status, error } };
                return { ...prev, stages: newStages };
            });
             setProducts(prev => prev.map(p => {
                if (p.id === newProduct.id && p.analysisStatus) {
                    const newStages = { ...p.analysisStatus.stages, [stage]: { status, error } };
                    return { ...p, analysisStatus: { ...p.analysisStatus, stages: newStages } };
                }
                return p;
            }));
        };

        try {
            // Create the client AFTER the connection is ensured.
            const ai = getGeminiClient();
            const result = await runComprehensiveAnalysis(ai, productName, productUrl, onProgress);
            setProducts(prev => prev.map(p =>
                // FIX: Replaced string literal with enum member to satisfy TypeScript type checking.
                p.id === newProduct.id ? { ...p, status: ProductAnalysisStatus.COMPLETED, analysisResult: result, category: result.product_analysis.category } : p
            ));
            showNotification(`Analysis for "${productName}" completed successfully!`, 'success');
            setTimeout(() => {
                setIsAnalysisModalOpen(false);
                setCurrentAnalysisStatus(null);
            }, 2000);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during analysis.";
            setProducts(prev => prev.map(p =>
                // FIX: Replaced string literal with enum member to satisfy TypeScript type checking.
                p.id === newProduct.id ? { ...p, status: ProductAnalysisStatus.FAILED } : p
            ));
            // The modal shows the detailed error, so a generic notification is sufficient here.
            if (!errorMessage.includes("Project Key is invalid")) {
               showNotification(`Analysis failed for "${productName}".`, 'error');
            } else {
               showNotification(errorMessage, 'error');
            }
        }
    };
    
    const handleEnhanceProduct = async (product: Product, feedback: string) => {
        if (!product.analysisResult) return;

        const isConnected = await ensureAiServiceConnected();
        if (!isConnected) {
            showNotification('AI service connection is required to enhance products.', 'error');
            return;
        }
        
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: true } : p));
        setSelectedProduct(prev => prev && prev.id === product.id ? { ...prev, enhancementLoading: true } : prev);

        try {
            // Create the client AFTER the connection is ensured.
            const ai = getGeminiClient();
            const newHtml = await enhanceHtmlContent(ai, product.name, product.analysisResult, product.analysisResult.final_output.html_content, feedback);
            
            const updatedProduct: Product = {
                ...product,
                isEnhanced: true,
                enhancementLoading: false,
                analysisResult: {
                    ...product.analysisResult,
                    final_output: {
                        ...product.analysisResult.final_output,
                        html_content: newHtml,
                    }
                }
            };

            setProducts(prev => prev.map(p => p.id === product.id ? updatedProduct : p));
            setSelectedProduct(updatedProduct);
            showNotification(`"${product.name}" page has been successfully enhanced!`, 'success');

        } catch (error) {
            showNotification('Failed to enhance the page. Please try again.', 'error');
             setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: false } : p));
             setSelectedProduct(prev => prev && prev.id === product.id ? { ...prev, enhancementLoading: false } : prev);
        }
    };


    const handleDelete = (product: Product) => {
        setProductToDelete(product);
    };

    const handleConfirmDelete = () => {
        if (productToDelete) {
            setProducts(products.filter(p => p.id !== productToDelete.id));
            setProductToDelete(null);
            return `Product "${productToDelete.name}" has been deleted.`;
        }
        return '';
    };
    
    const handleConfirmAction = (product: Product, action: ConfirmedAction) => {
        setProductToConfirmAction(product);
        setActionToConfirm(action);
    };

    const handleExecuteAction = () => {
        if (productToConfirmAction && actionToConfirm) {
            // FIX: Replaced string literals with enum members to satisfy TypeScript type checking.
            const newStatus = actionToConfirm === 'PUBLISH' ? ProductAnalysisStatus.PUBLISHED : ProductAnalysisStatus.COMPLETED;
            setProducts(products.map(p => p.id === productToConfirmAction.id ? { ...p, status: newStatus } : p));
            return `Product "${productToConfirmAction.name}" has been ${actionToConfirm.toLowerCase()}ed.`;
        }
        return '';
    };

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = filterStatus === 'ALL' || product.status === filterStatus;
            return matchesSearch && matchesStatus;
        });
    }, [products, searchTerm, filterStatus]);


    return (
        <div className="min-h-screen flex flex-col">
            <Header publishedCount={publishedCount} />
            <main className="flex-grow container mx-auto px-4 md:px-8 py-8">
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    <div className="lg:col-span-2">
                        <AnalyticsSummary products={products} />
                    </div>
                    <div>
                        <ProductForm onAddProduct={handleAddProduct} />
                    </div>
                </div>

                 <div className="mb-8">
                     <SetupGuide />
                 </div>

                <div className="space-y-6">
                    <DashboardControls
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        filterStatus={filterStatus}
                        setFilterStatus={setFilterStatus}
                    />
                    <ProductList
                        products={filteredProducts}
                        onViewResults={setSelectedProduct}
                        onDelete={handleDelete}
                        onConfirmAction={handleConfirmAction}
                    />
                </div>
            </main>

            {isAnalysisModalOpen && currentAnalysisStatus && (
                <AnalysisModal
                    isOpen={isAnalysisModalOpen}
                    onClose={() => {
                        setIsAnalysisModalOpen(false);
                        setCurrentAnalysisStatus(null);
                    }}
                    analysisStatus={currentAnalysisStatus}
                />
            )}
            
            {selectedProduct && (
                <ResultsModal
                    isOpen={!!selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    product={selectedProduct}
                    onProductUpdate={(updatedProduct) => {
                         setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
                    }}
                    onEnhanceProduct={handleEnhanceProduct}
                />
            )}

            {productToDelete && (
                <DeleteConfirmationModal
                    productName={productToDelete.name}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setProductToDelete(null)}
                />
            )}
            
            {productToConfirmAction && actionToConfirm && (
                <ActionConfirmationModal
                    product={productToConfirmAction}
                    actionType={actionToConfirm}
                    onConfirm={handleExecuteAction}
                    onCancel={() => {
                        setProductToConfirmAction(null);
                        setActionToConfirm(null);
                    }}
                />
            )}
        </div>
    );
};

export default Dashboard;