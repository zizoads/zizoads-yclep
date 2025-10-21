import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { type Product, type AnalysisStatus, ProductAnalysisStatus, type AgentName, type ConfirmedAction } from '../types';
import { runComprehensiveAnalysis, enhanceHtmlContent, getGeminiClient, generateImprovementSuggestions } from '../services/geminiService';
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
    const [initialModalTab, setInitialModalTab] = useState('review');
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const [productToConfirmAction, setProductToConfirmAction] = useState<Product | null>(null);
    const [actionToConfirm, setActionToConfirm] = useState<ConfirmedAction | null>(null);

    // This function attempts to get a Gemini client. If it fails due to a missing key,
    // it prompts the user to select one and then retries. This happens "just-in-time".
    const getAiClientOrPrompt = async (): Promise<GoogleGenAI | null> => {
        try {
            // Optimistic first attempt: assumes key is already available.
            return getGeminiClient();
        } catch (initialError) {
             // If the first attempt fails, check if the aistudio environment exists to prompt the user.
            if (window.aistudio) {
                try {
                    showNotification("AI service requires connection. Please select a project key.", 'info');
                    await window.aistudio.openSelectKey();
                    
                    // After the user selects a key, we poll for a short period for it to become available.
                    const maxWaitTime = 10000; // 10 seconds
                    const pollInterval = 500;
                    let timeWaited = 0;

                    while (timeWaited < maxWaitTime) {
                         try {
                            const client = getGeminiClient();
                            showNotification("AI Service connected successfully!", 'success');
                            return client; // Success!
                        } catch (pollError) {
                            if (pollError instanceof Error && pollError.message.includes("Project Key is invalid")) {
                                await new Promise(resolve => setTimeout(resolve, pollInterval));
                                timeWaited += pollInterval;
                            } else {
                                throw pollError; // A different, unexpected error occurred.
                            }
                        }
                    }
                    throw new Error("API key selection timed out. Please try again.");

                } catch (promptError) {
                    const errorMessage = promptError instanceof Error ? promptError.message : 'An unknown error occurred.';
                    showNotification(`Failed to connect AI service: ${errorMessage}`, 'error');
                    return null;
                }
            } else {
                 // aistudio environment not found, and the initial attempt failed.
                const errorMessage = initialError instanceof Error ? initialError.message : 'Failed to connect to AI service.';
                showNotification(errorMessage, 'error');
                return null;
            }
        }
    };

    const handleAddProduct = async (productName: string, productUrl: string) => {
        const ai = await getAiClientOrPrompt();
        if (!ai) {
            showNotification("Could not connect to Mastermind AI. Analysis cancelled.", 'error');
            return;
        }

        const newProduct: Product = {
            id: `prod_${Date.now()}`,
            name: productName,
            url: productUrl,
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
            const result = await runComprehensiveAnalysis(ai, productName, productUrl, onProgress);
            setProducts(prev => prev.map(p =>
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
                p.id === newProduct.id ? { ...p, status: ProductAnalysisStatus.FAILED } : p
            ));
            showNotification(`Analysis failed for "${productName}".`, 'error');
        }
    };
    
    const handleEnhanceProduct = async (product: Product, feedback: string) => {
        if (!product.analysisResult) return;

        const ai = await getAiClientOrPrompt();
        if (!ai) return;
        
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: true } : p));
        setSelectedProduct(prev => prev && prev.id === product.id ? { ...prev, enhancementLoading: true } : prev);

        try {
            const newHtml = await enhanceHtmlContent(ai, product.name, product.url, product.analysisResult, product.analysisResult.final_output.html_content, feedback);
            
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
    
    const handleGetSuggestions = async (product: Product) => {
        if (!product.analysisResult) return;

        const ai = await getAiClientOrPrompt();
        if (!ai) return;
        
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, suggestionsLoading: true } : p));
        setSelectedProduct(prev => prev && prev.id === product.id ? { ...prev, suggestionsLoading: true } : prev);

        try {
            const suggestions = await generateImprovementSuggestions(ai, product.name, product.analysisResult);
            
            const updatedProduct: Product = { ...product, suggestionsLoading: false, enhancementSuggestions: suggestions };

            setProducts(prev => prev.map(p => p.id === product.id ? updatedProduct : p));
            setInitialModalTab('improvements');
            setSelectedProduct(updatedProduct);
            showNotification(`Generated ${suggestions.length} new suggestions!`, 'success');

        } catch (error) {
            showNotification('Failed to get improvement suggestions.', 'error');
             setProducts(prev => prev.map(p => p.id === product.id ? { ...p, suggestionsLoading: false } : p));
             setSelectedProduct(prev => prev && prev.id === product.id ? { ...prev, suggestionsLoading: false } : prev);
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
                        onGetSuggestions={handleGetSuggestions}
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
                    onClose={() => {
                        setSelectedProduct(null);
                        setInitialModalTab('review');
                    }}
                    product={selectedProduct}
                    onProductUpdate={(updatedProduct) => {
                         setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
                    }}
                    onEnhanceProduct={handleEnhanceProduct}
                    onGetSuggestions={handleGetSuggestions}
                    initialTab={initialModalTab}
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