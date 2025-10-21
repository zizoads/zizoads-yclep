
import React, { useState, useMemo } from 'react';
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
import { ArticleStatus } from '../types';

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

  const routeParts = route.split('/');
  const isBlogPage = route.startsWith('#/site/blog');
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
        return article ? <ArticlePage article={article} allProducts={products} /> : <div>Article not found or not published.</div>;
    }
    
    if (isBlogPage) {
        const publishedArticles = articles.filter(a => a.status === ArticleStatus.PUBLISHED);
        return <BlogPage articles={publishedArticles} />;
    }

    // Homepage
    return (
        <>
            <Hero />
            <div className="container mx-auto p-4 md:p-8">
                {topRatedProduct && <TopRatedProduct product={topRatedProduct} />}
                <FilteringControls
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    sortOption={sortOption}
                    onSortChange={setSortOption}
                />
                {selectedCategory !== 'all' && (
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 capitalize">
                        Showing Products in: <span className="text-indigo-600">{selectedCategory}</span>
                    </h2>
                )}
                <ProductGrid 
                    products={filteredAndSortedProducts}
                    onToggleCompare={handleToggleCompare}
                    compareList={compareList}
                />
            </div>
        </>
    );
  };


  return (
    <div className="flex flex-col min-h-screen bg-white">
      <PublicHeader isAdmin={isAdmin} searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      <main className="flex-grow">
        {renderPageContent()}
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
