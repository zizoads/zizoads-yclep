import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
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
     * Ensures a valid, instantiated AI client is available. It handles prompting the user
     * for a key and retries creating the client to overcome timing issues.
     * @returns {Promise<GoogleGenAI | null>} - A connected Gemini client or null on failure.
     */
    const ensureAiServiceConnected = async (): Promise<GoogleGenAI | null> => {
        if (!window.aistudio) {
            console.warn("AI Studio environment not detected. Assuming API_KEY is set via environment variables.");
             try {
                return getGeminiClient();
            } catch (e) {
                showNotification(e instanceof Error ? e.message : 'Failed to connect to AI service.', 'error');
                return null;
            }
        }

        try {
            // First, try to connect without prompting, in case the key is already there.
            if (await window.aistudio.hasSelectedApiKey()) {
                try {
                    // Give the environment a brief moment to sync after the flag is set.
                    await new Promise(resolve => setTimeout(resolve, 250)); 
                    const client = getGeminiClient();
                    if (client) return client;
                } catch (e) {
                    console.warn("hasSelectedApiKey was true, but getGeminiClient failed. Proceeding to prompt user.");
                }
            }

            // If the initial check fails or the key is not present, prompt the user.
            await window.aistudio.openSelectKey();
            
            // Now, retry getting the client until it's available or we time out.
            // This is the core fix: we're retrying the actual connection, not just checking a flag.
            const maxWaitTime = 15000; // 15 seconds
            const pollInterval = 500; // 0.5 seconds
            let timeWaited = 0;

            while (timeWaited < maxWaitTime) {
                await new Promise(resolve => setTimeout(resolve, pollInterval));
                timeWaited += pollInterval;

                if (await window.aistudio.hasSelectedApiKey()) {
                     try {
                        const client = getGeminiClient();
                        if (client) {
                            return client; // Success! We have a working client.
                        }
                    } catch (e) {
                        // Ignore "invalid key" errors and continue polling, as the key might still be propagating.
                        if (!(e instanceof Error && e.message.includes("Project Key is invalid"))) {
                           throw e; // Rethrow other unexpected errors.
                        }
                    }
                }
            }

            throw new Error("API key selection timed out. Please close the dialog and try again.");

        } catch (e) {
            console.error("Error connecting to AI service:", e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            showNotification(`Failed to connect AI service: ${errorMessage}`, 'error');
            return null;
        }
    };


    const handleAddProduct = async (productName: string, productUrl: string) => {
        const ai = await ensureAiServiceConnected();
        if (!ai) {
            // Notification is handled within the connection function.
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

        const ai = await ensureAiServiceConnected();
        if (!ai) {
            return;
        }
        
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: true } : p));
        setSelectedProduct(prev => prev && prev.id === product.id ? { ...prev, enhancementLoading: true } : prev);

        try {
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