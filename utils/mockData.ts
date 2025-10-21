import type { AnalysisResult } from '../types';

export function getMockAnalysisResult(productName: string, url:string): AnalysisResult {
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
