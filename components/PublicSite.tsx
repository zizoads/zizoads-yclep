import React from 'react';
import type { Product } from '../types';
import PublicHeader from './PublicHeader';
import ProductCard from './ProductCard';
import Hero from './Hero';
import FeaturedProducts from './FeaturedProducts';
import PublicFooter from './PublicFooter';
import ProductReviewPage from './ProductReviewPage';

interface PublicSiteProps {
  products: Product[];
  route: string;
  isAdmin: boolean;
}

const PublicSite: React.FC<PublicSiteProps> = ({ products, route, isAdmin }) => {
  const routeParts = route.split('/');
  const isProductPage = route.startsWith('#/site/product/') && routeParts.length === 4;
  const productId = isProductPage ? routeParts[3] : null;
  const product = productId ? products.find(p => p.id === productId) : null;

  if (isProductPage) {
    return (
        product ? (
            <ProductReviewPage product={product} isAdmin={isAdmin} />
        ) : (
             <div className="flex flex-col min-h-screen">
                <PublicHeader isAdmin={isAdmin} />
                <main className="flex-grow">
                    <div className="container mx-auto p-4 md:p-8 flex-grow">
                        <div className="text-center py-20">
                        <h1 className="text-4xl font-bold text-white">Product Not Found</h1>
                        <p className="text-gray-400 mt-4">The product you are looking for does not exist or has not been published.</p>
                        <a href="#/site" className="mt-6 inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded">Back to Homepage</a>
                        </div>
                    </div>
                </main>
                <PublicFooter />
             </div>
        )
    );
  }

  // --- Homepage with new structure ---
  const groupedProducts = products.reduce((acc, product) => {
    const category = product.category || 'Miscellaneous'; // Default category
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(product);
    return acc;
  }, {} as Record<string, Product[]>);

  // Determine featured products (top 3 by SEO score)
  const featuredProducts = [...products]
    // FIX: The `seo_score` is nested under `seo_metadata`, not `content_generation`.
    .sort((a, b) => (b.analysisResult?.seo_metadata?.seo_score ?? 0) - (a.analysisResult?.seo_metadata?.seo_score ?? 0))
    .slice(0, 3);


  return (
    <div className="flex flex-col min-h-screen">
      <PublicHeader isAdmin={isAdmin} />
      <main className="flex-grow">
        <Hero />
        
        {featuredProducts.length > 0 && <FeaturedProducts products={featuredProducts} />}

        <div className="container mx-auto p-4 md:p-8">
            {products.length > 0 ? (
                <div className="space-y-12">
                    {Object.entries(groupedProducts).map(([category, productsInCategory]) => (
                        <section key={category}>
                            <h3 className="text-3xl font-bold text-indigo-400 border-b-2 border-gray-700 pb-2 mb-6">{category}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {productsInCategory.map(p => (
                                    <ProductCard key={p.id} product={p} />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-gray-800/50 rounded-lg">
                    <h2 className="text-2xl font-bold text-white">Coming Soon</h2>
                    <p className="text-gray-400 mt-2">No products have been published yet. Check back soon!</p>
                </div>
            )}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export default PublicSite;