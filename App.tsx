import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import PublicSite from './components/PublicSite';
import AdminLogin from './components/AdminLogin';
import { NotificationProvider } from './contexts/NotificationContext';
import Notification from './components/Notification';
import ErrorBoundary from './components/ErrorBoundary';
import type { Product } from './types';
import { ProductAnalysisStatus } from './types';

// Mock data generator for demo purposes
function getMockAnalysisResult(productName: string, url: string) {
  const score = Math.floor(Math.random() * 30 + 70);
  return {
    product_analysis: {
      category: "Electronics",
      target_audience: ["Tech Enthusiasts", "Professionals", "Students"],
      key_features: ["Ultra-fast processor", "Long battery life", "Stunning 4K display", "Lightweight design"],
      pros: ["Incredible performance for the price.", "Sleek and portable.", "Excellent keyboard and trackpad."],
      cons: ["Webcam quality could be better.", "Limited port selection."],
      summary: `The ${productName} is a powerhouse in a slim package, offering top-tier performance that handles demanding tasks with ease. Its vibrant display and comfortable keyboard make it a joy to use for both work and play.`,
      verdict: `For users seeking a high-performance laptop without the premium price tag, the ${productName} is an exceptional choice. While it has minor drawbacks like its webcam, its overall value is hard to beat. Highly recommended.`,
      overall_score: score,
    },
    competitor_analysis: {
      top_competitors: [
        { url: "https://example.com/competitor-a", title: "Competitor A Laptop", strengths: ["Brand recognition", "Slightly better battery"] },
        { url: "https://example.com/competitor-b", title: "Competitor B UltraBook", strengths: ["Thinner design", "More color options"] },
      ],
      strategy_summary: "Competitors focus on brand and aesthetics. We can win by highlighting superior performance-to-price ratio and display quality.",
      identified_keywords: ["best budget laptop", `${productName} review`, "powerful laptop for coding"],
    },
    seo_metadata: {
      title: `${productName} Review (2024): The Ultimate Performance Laptop?`,
      meta_description: `Is the ${productName} the best value laptop of the year? Our in-depth review covers performance, battery, display, and compares it to top competitors.`,
      meta_keywords: [`${productName}`, "laptop review", "best laptop 2024"],
      seo_score: Math.floor(Math.random() * 15 + 80),
    },
    data_quality_metrics: {
      overall_score: Math.floor(Math.random() * 10 + 90),
      semantic_coherence: 0.95,
      contextual_relevance: 0.98,
      anomaly_score: 0.05,
    },
    final_output: {
      html_content: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <script src="https://cdn.tailwindcss.com"></script>
          <title>${productName} Review</title>
        </head>
        <body class="bg-gray-100 text-gray-800">
          <div class="container mx-auto p-8">
            <h1 class="text-4xl font-bold mb-4">In-Depth Review: The ${productName}</h1>
            <p class="mb-4">This is a placeholder for the full, AI-generated review page content. It would include detailed sections on features, performance, design, and a final verdict with a call-to-action button linking to ${url}.</p>
            <a href="${url}" target="_blank" rel="noopener noreferrer" class="inline-block bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 transition">Check Price & Buy Now</a>
          </div>
        </body>
        </html>
      `,
    },
  };
}


const App: React.FC = () => {
  const [route, setRoute] = useState(window.location.hash || '#/site');
  const [isAdmin, setIsAdmin] = useState(sessionStorage.getItem('isAdmin') === 'true');
  
  // A mock product list. In a real app, this would be fetched from a backend.
  const [products, setProducts] = useState<Product[]>(() => {
    const savedProducts = localStorage.getItem('products');
    return savedProducts ? JSON.parse(savedProducts) : [
      // Some initial data for demonstration
      {
        id: "prod_1",
        name: "QuantumLeap Pro Laptop",
        url: "https://example.com/quantumleap-pro",
        status: ProductAnalysisStatus.PUBLISHED,
        category: 'Electronics',
        isEnhanced: true,
      },
      {
        id: "prod_2",
        name: "EcoFlow Smart Water Bottle",
        url: "https://example.com/ecoflow-bottle",
        status: ProductAnalysisStatus.COMPLETED,
        category: 'Gadgets',
      }
    ].map(p => ({ ...p, analysisResult: getMockAnalysisResult(p.name, p.url) })); // Add mock data to all
  });
  
  // Persist products to localStorage
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);


  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash || '#/site');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleLoginSuccess = () => {
    sessionStorage.setItem('isAdmin', 'true');
    setIsAdmin(true);
    window.location.hash = '#/admin';
  };

  const renderContent = () => {
    if (route.startsWith('#/admin')) {
      if (!isAdmin) {
        return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
      }
      const publishedProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);
      return <Dashboard products={products} setProducts={setProducts} publishedCount={publishedProducts.length} />;
    }
    
    const publicProducts = products.filter(p => p.status === ProductAnalysisStatus.PUBLISHED);
    return <PublicSite products={publicProducts} route={route} isAdmin={isAdmin} />;
  };

  return (
    <ErrorBoundary>
        <NotificationProvider>
            <div className="bg-gray-900 text-gray-100 min-h-screen font-sans">
                {renderContent()}
                <Notification />
            </div>
        </NotificationProvider>
    </ErrorBoundary>
  );
};

export default App;
