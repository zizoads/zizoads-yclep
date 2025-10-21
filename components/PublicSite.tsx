
import React, { useState, useMemo, useEffect } from 'react';
import type { Product, Article, SortOption } from '../types';
import PublicHeader from './PublicHeader';
import Hero from './Hero';
import PublicFooter from './PublicFooter';
import FilteringControls from './FilteringControls';
import ProductGrid from './ProductGrid';
import CompareTray from './CompareTray';
import ComparisonModal from './ComparisonModal';
import TopRatedProduct from './TopRatedProduct';
import BlogPage from './BlogPage';
import ArticlePage from './ArticlePage';
import AboutPage from './AboutPage';
import ContactPage from './ContactPage';
import PrivacyPage from './PrivacyPage';
import { ArticleStatus } from '../types';
import LatestArticles from './LatestArticles';

interface PublicSiteProps {
  products: Product[];
  articles: Article[];
  route: string;
  isAdmin: boolean;
}

const PublicSite: React.FC<PublicSiteProps> = ({ products, articles, route, isAdmin }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('score');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(route);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (route !== currentRoute) {
        setIsAnimating(true);
        // Wait for animation to finish before changing the content
        const timer = setTimeout(() => {
            setCurrentRoute(route);
            setIsAnimating(false);
            window.scrollTo(0, 0); // Scroll to top on page change
        }, 200); // Should be less than animation duration
        return () => clearTimeout(timer);
    }
  }, [route, currentRoute]);


  const routeParts = currentRoute.split('/');
  const isBlogPage = currentRoute.startsWith('#/site/blog');
  const isArticlePage = isBlogPage && routeParts.length === 4;
  const articleId = isArticlePage ? routeParts[3] : null;

  const categories = useMemo(() => {
    const allCategories = new Set(products.map(p => p.category).filter(Boolean) as string[]);
    return ['all', ...Array.from(allCategories)];
  }, [products]);

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
        switch (sortOption) {
          case 'score':
            return (b.analysisResult?.product_analysis.overall_score ?? 0) - (a.analysisResult?.product_analysis.overall_score ?? 0);
          case 'name':
            return a.name.localeCompare(b.name);
          case 'newest':
            const aIdNum = parseInt(a.id.split('_')[1] || '0');
            const bIdNum = parseInt(b.id.split('_')[1] || '0');
            return bIdNum - aIdNum;
          default:
            return 0;
        }
      });
  }, [products, sortOption]);

  const filteredAndSortedProducts = useMemo(() => {
    return sortedProducts
      .filter(p => {
        const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
      });
  }, [sortedProducts, searchTerm, selectedCategory]);

  const topRatedProduct = useMemo(() => {
    if (products.length === 0) return null;
    return [...products].sort((a, b) => (b.analysisResult?.product_analysis.overall_score ?? 0) - (a.analysisResult?.product_analysis.overall_score ?? 0))[0];
  }, [products]);
  
  const publishedArticles = articles.filter(a => a.status === ArticleStatus.PUBLISHED);

  const handleToggleCompare = (product: Product) => {
    setCompareList(prev => {
      const isInList = prev.find(p => p.id === product.id);
      if (isInList) {
        return prev.filter(p => p.id !== product.id);
      } else {
        if (prev.length < 3) {
          return [...prev, product];
        }
      }
      return prev;
    });
  };

  const handleRemoveFromCompare = (productId: string) => {
    setCompareList(prev => prev.filter(p => p.id !== productId));
  };

  const handleClearCompare = () => {
    setCompareList([]);
  };

  const renderPageContent = () => {
    if (isArticlePage) {
        const article = articles.find(a => a.id === articleId && a.status === ArticleStatus.PUBLISHED);
        return article ? <ArticlePage article={article} allProducts={products} /> : <div className="text-center py-20">Article not found or not published.</div>;
    }
    
    switch (currentRoute) {
        case '#/site/blog':
            return <BlogPage articles={publishedArticles} />;
        case '#/site/about':
            return <AboutPage />;
        case '#/site/contact':
            return <ContactPage />;
        case '#/site/privacy':
            return <PrivacyPage />;
        case '#/site':
        default: // Homepage
            return (
                <>
                    <Hero />
                    <div className="container mx-auto p-4 md:p-8">
                        {topRatedProduct && <TopRatedProduct product={topRatedProduct} />}
                    </div>

                    <LatestArticles articles={publishedArticles} />

                    <div className="container mx-auto p-4 md:p-8 mt-12">
                        <div className="text-center mb-10">
                            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                                All Product Reviews
                            </h2>
                            <p className="mt-4 text-lg leading-6 text-gray-600">Filter and sort to find the perfect product for you.</p>
                        </div>
                        <FilteringControls
                            categories={categories}
                            selectedCategory={selectedCategory}
                            onCategoryChange={setSelectedCategory}
                            sortOption={sortOption}
                            onSortChange={setSortOption}
                        />
                        <ProductGrid 
                            products={filteredAndSortedProducts}
                            onToggleCompare={handleToggleCompare}
                            compareList={compareList}
                        />
                    </div>
                </>
            );
    }
  };


  return (
    <div className="flex flex-col min-h-screen bg-white">
      <PublicHeader isAdmin={isAdmin} searchTerm={searchTerm} onSearchChange={setSearchTerm} route={currentRoute} />
      <main className="flex-grow">
        <div className={!isAnimating ? 'page-transition' : ''}>
          {renderPageContent()}
        </div>
      </main>
      <PublicFooter />
      {compareList.length > 0 && (
        <CompareTray 
            items={compareList} 
            onRemove={handleRemoveFromCompare}
            onClear={handleClearCompare}
            onCompare={() => setShowComparisonModal(true)}
        />
      )}
      {showComparisonModal && (
        <ComparisonModal 
            items={compareList}
            onClose={() => setShowComparisonModal(false)}
        />
      )}
    </div>
  );
};

export default PublicSite;