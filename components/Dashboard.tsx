



import React, { useState, useMemo } from 'react';
import { type Product, type Article, type AnalysisStatus, ProductAnalysisStatus, type AgentName, type ConfirmedAction } from '../types';
import { runComprehensiveAnalysis, enhanceHtmlContent, generateImprovementSuggestions, generateArticleImprovementSuggestions, enhanceArticleContent, enhanceArticleWithAllSuggestions } from '../services/mastermindService';
import { useNotification } from '../contexts/NotificationContext';
import { ANALYSIS_STAGES } from '../constants';

import Header from './Header';
import AnalyticsSummary from './AnalyticsSummary';
import ProductForm from './ProductForm';
import ProductList from './ProductList';
import DashboardControls from './DashboardControls';
import AnalysisModal from './AnalysisModal';
import SetupGuide from './SetupGuide';
import ResultsModal from './ResultsModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import ActionConfirmationModal from './ActionConfirmationModal';
import ContentHub from './ContentHub';
import RocketLaunchIcon from './icons/RocketLaunchIcon';
import NewspaperIcon from './icons/NewspaperIcon';
import ArticlePreviewModal from './ArticlePreviewModal';

interface DashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  articles: Article[];
  setArticles: React.Dispatch<React.SetStateAction<Article[]>>;
  publishedCount: number;
}

const initialAnalysisStatus = (productName: string): AnalysisStatus => ({
    productName,
    stages: ANALYSIS_STAGES.reduce((acc, stage) => {
        acc[stage.agent] = { status: 'pending' };
        return acc;
    }, {} as Record<AgentName, { status: 'pending' | 'running' | 'completed' | 'failed', error?: string }>)
});


const Dashboard: React.FC<DashboardProps> = ({ products, setProducts, articles, setArticles, publishedCount }) => {
    const { showNotification } = useNotification();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<ProductAnalysisStatus | 'ALL'>('ALL');
    const [activeTab, setActiveTab] = useState('products');

    const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
    const [currentAnalysisStatus, setCurrentAnalysisStatus] = useState<AnalysisStatus | null>(null);

    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [articleToPreview, setArticleToPreview] = useState<Article | null>(null);
    const [initialModalTab, setInitialModalTab] = useState('review');
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const [productToConfirmAction, setProductToConfirmAction] = useState<Product | null>(null);
    const [actionToConfirm, setActionToConfirm] = useState<ConfirmedAction | null>(null);

    const handleAddProduct = async (productName: string, productUrl: string) => {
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
            const result = await runComprehensiveAnalysis(productName, productUrl, onProgress);
            setProducts(prev => prev.map(p =>
                p.id === newProduct.id ? { ...p, status: ProductAnalysisStatus.COMPLETED, analysisResult: result, category: result.product_analysis.category } : p
            ));
            showNotification(`Analysis for "${productName}" completed successfully!`, 'success');
            setTimeout(() => {
                setIsAnalysisModalOpen(false);
                setCurrentAnalysisStatus(null);
            }, 2000);
        } catch (error) {
            console.error(error);
            setProducts(prev => prev.map(p =>
                p.id === newProduct.id ? { ...p, status: ProductAnalysisStatus.FAILED } : p
            ));
            showNotification(`Analysis failed for "${productName}". Please check the configuration.`, 'error');
        }
    };
    
    const handleEnhanceProduct = async (product: Product, feedback: string) => {
        if (!product.analysisResult) return;
        
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, enhancementLoading: true } : p));
        setSelectedProduct(prev => prev && prev.id === product.id ? { ...prev, enhancementLoading: true } : prev);

        try {
            const newHtml = await enhanceHtmlContent(product.name, product.url, product.analysisResult, product.analysisResult.final_output.html_content, feedback);
            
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
        
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, suggestionsLoading: true } : p));
        setSelectedProduct(prev => prev && prev.id === product.id ? { ...prev, suggestionsLoading: true } : prev);

        try {
            const suggestions = await generateImprovementSuggestions(product.name, product.analysisResult);
            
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

    const handleGetArticleSuggestions = async (article: Article) => {
        if (!article.analysisResult) return;
        
        setArticles(prev => prev.map(a => a.id === article.id ? { ...a, suggestionsLoading: true } : a));
        if (articleToPreview?.id === article.id) {
            setArticleToPreview(prev => prev ? { ...prev, suggestionsLoading: true } : null);
        }

        try {
            const suggestions = await generateArticleImprovementSuggestions(article.analysisResult);
            
            const updatedArticle: Article = { ...article, suggestionsLoading: false, enhancementSuggestions: suggestions };

            setArticles(prev => prev.map(a => a.id === article.id ? updatedArticle : a));
            if (articleToPreview?.id === article.id) {
                setArticleToPreview(updatedArticle);
            }
            showNotification(`Generated ${suggestions.length} new article suggestions!`, 'success');

        } catch (error) {
            showNotification('Failed to get article improvement suggestions.', 'error');
            setArticles(prev => prev.map(a => a.id === article.id ? { ...a, suggestionsLoading: false } : a));
            if (articleToPreview?.id === article.id) {
                setArticleToPreview(prev => prev ? { ...prev, suggestionsLoading: false } : null);
            }
        }
    };

    const handleEnhanceArticle = async (article: Article, feedback: string) => {
        if (!article.analysisResult) return;
        
        setArticles(prev => prev.map(a => a.id === article.id ? { ...a, enhancementLoading: true } : a));
        if (articleToPreview?.id === article.id) {
            setArticleToPreview(prev => prev ? { ...prev, enhancementLoading: true } : null);
        }

        try {
            const newAnalysisResult = await enhanceArticleContent(article.analysisResult, feedback);
            
            const updatedArticle: Article = {
                ...article,
                enhancementLoading: false,
                analysisResult: newAnalysisResult,
            };

            setArticles(prev => prev.map(a => a.id === article.id ? updatedArticle : a));
             if (articleToPreview?.id === article.id) {
                setArticleToPreview(updatedArticle);
            }
            showNotification(`Article "${newAnalysisResult.title}" has been successfully enhanced!`, 'success');

        } catch (error) {
            showNotification('Failed to enhance the article. Please try again.', 'error');
            setArticles(prev => prev.map(a => a.id === article.id ? { ...a, enhancementLoading: false } : a));
            if (articleToPreview?.id === article.id) {
                setArticleToPreview(prev => prev ? { ...prev, enhancementLoading: false } : null);
            }
        }
    };
    
    const handleEnhanceArticleWithAllSuggestions = async (article: Article) => {
        if (!article.analysisResult || !article.enhancementSuggestions || article.enhancementSuggestions.length === 0) return;

        setArticles(prev => prev.map(a => a.id === article.id ? { ...a, enhancementLoading: true } : a));
        if (articleToPreview?.id === article.id) {
            setArticleToPreview(prev => prev ? { ...prev, enhancementLoading: true } : null);
        }

        try {
            const newAnalysisResult = await enhanceArticleWithAllSuggestions(article.analysisResult, article.enhancementSuggestions);
            
            const updatedArticle: Article = {
                ...article,
                enhancementLoading: false,
                analysisResult: newAnalysisResult,
                enhancementSuggestions: [], // Clear suggestions after applying them
            };

            setArticles(prev => prev.map(a => a.id === article.id ? updatedArticle : a));
             if (articleToPreview?.id === article.id) {
                setArticleToPreview(updatedArticle);
            }
            showNotification(`Article "${newAnalysisResult.title}" has been successfully enhanced with all suggestions!`, 'success');

        } catch (error) {
            showNotification('Failed to enhance the article with all suggestions. Please try again.', 'error');
            setArticles(prev => prev.map(a => a.id === article.id ? { ...a, enhancementLoading: false } : a));
            if (articleToPreview?.id === article.id) {
                setArticleToPreview(prev => prev ? { ...prev, enhancementLoading: false } : null);
            }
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
    
    const TabButton: React.FC<{ tabName: string; label: string; icon: React.ReactNode }> = ({ tabName, label, icon }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tabName
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-600 hover:bg-gray-200'
            }`}
            >
            {icon}
            <span>{label}</span>
        </button>
    );

    return (
        <div className="min-h-screen flex flex-col">
            <Header publishedCount={publishedCount} />
            <main className="flex-grow container mx-auto px-4 md:px-8 py-8">
                
                <div className="mb-6 border-b border-gray-200">
                    <div className="flex space-x-4">
                        <TabButton tabName="products" label="Product Pipeline" icon={<RocketLaunchIcon className="w-5 h-5"/>} />
                        <TabButton tabName="content" label="Content Hub" icon={<NewspaperIcon className="w-5 h-5"/>} />
                    </div>
                </div>

                {activeTab === 'products' && (
                    <>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                            <div className="lg:col-span-2">
                                <AnalyticsSummary products={products} />
                            </div>
                            <div>
                                <ProductForm onAddProduct={handleAddProduct} />
                            </div>
                        </div>

                        <div className="mb-8"><SetupGuide /></div>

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
                    </>
                )}

                {activeTab === 'content' && (
                    <ContentHub 
                        articles={articles} 
                        setArticles={setArticles}
                        onViewArticle={setArticleToPreview}
                    />
                )}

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

            {articleToPreview && (
                <ArticlePreviewModal
                    isOpen={!!articleToPreview}
                    onClose={() => setArticleToPreview(null)}
                    article={articleToPreview}
                    onGetSuggestions={handleGetArticleSuggestions}
                    onEnhanceArticle={handleEnhanceArticle}
                    onEnhanceArticleWithAllSuggestions={handleEnhanceArticleWithAllSuggestions}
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