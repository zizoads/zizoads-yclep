
import React from 'react';
import type { Article, Product } from '../types';
import ProductGrid from './ProductGrid';

interface ArticlePageProps {
    article: Article;
    allProducts: Product[];
}

const ArticlePage: React.FC<ArticlePageProps> = ({ article, allProducts }) => {
    const analysisResult = article.analysisResult;
    if (!analysisResult) {
        return <div className="text-center py-20">This article's content is not available.</div>;
    }

    const relatedProducts = allProducts.filter(product => 
        analysisResult.suggested_categories.includes(product.category || '')
    );

    return (
        <div className="bg-white">
            <div className="container mx-auto px-4 md:px-8 py-12 max-w-4xl">
                <header className="mb-8">
                    <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl mb-4">
                        {analysisResult.title}
                    </h1>
                    <p className="text-sm text-gray-500">
                        Published on {new Date(article.createdAt).toLocaleDateString()}
                    </p>
                </header>

                <div 
                    className="prose lg:prose-xl max-w-none text-gray-700"
                    dangerouslySetInnerHTML={{ __html: analysisResult.html_content }}
                />

                {relatedProducts.length > 0 && (
                    <section className="mt-16 pt-12 border-t border-gray-200">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
                            Related Product Reviews
                        </h2>
                        <ProductGrid 
                            products={relatedProducts}
                            onToggleCompare={() => {}} // Compare feature disabled in this context
                            compareList={[]}
                        />
                    </section>
                )}
            </div>
        </div>
    );
};

export default ArticlePage;
