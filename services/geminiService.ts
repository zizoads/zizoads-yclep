import type {
    AgentName,
    AnalysisResult,
    ArticleAnalysisResult,
} from '../types';
import { ANALYSIS_STAGES } from '../constants';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

type ProgressCallback = (stage: AgentName, status: 'running' | 'completed' | 'failed', error?: string) => void;

// Mock function to generate a fake but detailed product analysis result
const generateMockAnalysisResult = (productName: string, productUrl: string): AnalysisResult => {
    const score = Math.floor(Math.random() * 31) + 70; // 70-100
    const currentYear = new Date().getFullYear();
    return {
        product_analysis: {
            category: 'Electronics',
            target_audience: ['Tech Enthusiasts', 'Professionals', 'Gadget Lovers'],
            key_features: [
                `Advanced AI-powered features for ${productName}`,
                'Sleek, modern design',
                'Long-lasting battery life',
                'Seamless integration with other devices',
            ],
            pros: [
                'Exceptional performance and speed.',
                'Intuitive and user-friendly interface.',
                'High-quality build materials.',
            ],
            cons: [
                'Premium price point.',
                'Limited color options available at launch.',
            ],
            summary: `The ${productName} is a top-tier device in the electronics category, offering a powerful combination of performance, design, and intelligent features. It's designed for users who demand the best and are willing to invest in quality.`,
            verdict: `After extensive analysis, our AI concludes that the ${productName} is a fantastic choice for its target audience. While the price is high, the feature set and build quality justify the investment, making it a highly recommended product.`,
            overall_score: score,
        },
        competitor_analysis: {
            top_competitors: [
                { url: 'https://competitor-a.com', title: `${productName}'s Main Rival`, strengths: ['Lower price', 'Established brand recognition'] },
                { url: 'https://competitor-b.com', title: `Alternative for ${productName}`, strengths: ['Better ecosystem integration', 'More accessory options'] },
            ],
            strategy_summary: `To effectively market the ${productName}, focus on its superior performance and unique AI features that competitors lack. Highlight the premium build quality in marketing materials.`,
            identified_keywords: [`${productName} review`, `best new tech`, `buy ${productName}`, `smart gadgets ${currentYear}`],
        },
        seo_metadata: {
            title: `${productName} Review ${currentYear}: Is It Worth the Hype?`,
            meta_description: `Our in-depth, AI-powered review of the new ${productName}. We cover performance, features, pros, cons, and tell you if this is the right gadget for you.`,
            meta_keywords: [productName, 'review', 'tech', 'gadgets', 'electronics'],
            seo_score: Math.floor(Math.random() * 11) + 85, // 85-95
        },
        data_quality_metrics: {
            overall_score: Math.random() * 10 + 90,
            semantic_coherence: Math.random() * 0.1 + 0.9,
            contextual_relevance: Math.random() * 0.1 + 0.9,
            anomaly_score: Math.random() * 0.1,
        },
        final_output: {
            html_content: `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${productName} Review</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap" rel="stylesheet">
    <style> body { font-family: 'Inter', sans-serif; } </style>
</head>
<body class="bg-gray-100 text-gray-800">
    <div class="container mx-auto p-8">
        <header class="text-center mb-12">
            <h1 class="text-5xl font-black text-gray-900">${productName}</h1>
            <p class="text-xl text-indigo-600 font-semibold mt-2">The Ultimate AI-Powered Review</p>
        </header>
        <main>
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div class="lg:col-span-2 bg-white p-8 rounded-lg shadow-lg">
                    <h2 class="text-3xl font-bold mb-4">Our Verdict</h2>
                    <p class="text-lg mb-6">${`After extensive analysis, our AI concludes that the ${productName} is a fantastic choice for its target audience. While the price is high, the feature set and build quality justify the investment, making it a highly recommended product.`}</p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="bg-green-50 p-6 rounded-lg border-l-4 border-green-500">
                            <h3 class="text-xl font-semibold text-green-800 mb-2">Pros</h3>
                            <ul class="list-disc list-inside space-y-1 text-gray-700">
                                <li>Exceptional performance and speed.</li>
                                <li>Intuitive and user-friendly interface.</li>
                                <li>High-quality build materials.</li>
                            </ul>
                        </div>
                        <div class="bg-red-50 p-6 rounded-lg border-l-4 border-red-500">
                            <h3 class="text-xl font-semibold text-red-800 mb-2">Cons</h3>
                            <ul class="list-disc list-inside space-y-1 text-gray-700">
                                <li>Premium price point.</li>
                                <li>Limited color options available at launch.</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <aside class="bg-white p-8 rounded-lg shadow-lg text-center flex flex-col justify-between">
                    <div>
                        <h3 class="text-2xl font-bold">Overall Score</h3>
                        <div class="my-4 text-7xl font-black text-indigo-600">${score}</div>
                        <p class="text-gray-500">Based on our comprehensive AI analysis of over 100 data points.</p>
                    </div>
                    <a href="${productUrl}" target="_blank" rel="noopener noreferrer" class="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-4 rounded-lg transition-transform transform hover:scale-105">
                        Check Price & Buy Now
                    </a>
                </aside>
            </div>
        </main>
    </div>
</body>
</html>`
        },
        distribution_assets: {
            social_media: {
                twitter: `Just checked out the new ${productName}! 🚀 Our AI analysis gives it a score of ${score}/100. Is it the real deal? Read our full review to find out! #tech #review #${productName.replace(/\s+/g, '')}`,
                facebook: `Thinking about buying the new ${productName}? We put it through its paces with our advanced AI analysis. The results are in, and it scored an impressive ${score} out of 100! Read our detailed breakdown of pros, cons, and performance before you buy. Link in bio!`,
            },
            email: {
                subject: `Is the ${productName} Worth Your Money? Our AI Verdict is In!`,
                body: `Hi [Name],\n\nThe most anticipated gadget of the year, the ${productName}, is finally here, and our AI Mastermind has completed its full analysis. It scored an incredible ${score}/100!\n\nWe've broken down everything you need to know, from its key features to how it stacks up against the competition.\n\nRead our full, unbiased review to see if it's the right choice for you.\n\nBest,\nThe Yclep Team`,
            },
        },
    };
};


// Orchestrator: Manages the multi-agent pipeline via simulation
export const runComprehensiveAnalysis = async (
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<AnalysisResult> => {
    console.log(`[Mastermind] Starting MOCK analysis for ${productName}`);

    try {
        // This loop simulates the agent pipeline, updating progress for each stage.
        for (const stageInfo of ANALYSIS_STAGES) {
            onProgress(stageInfo.agent, 'running');
            await sleep(Math.random() * 800 + 400); // Simulate work for 0.4-1.2 seconds
            onProgress(stageInfo.agent, 'completed');
        }

        console.log(`[Mastermind] MOCK analysis complete for ${productName}`);
        // Return a fully formed, but fake, analysis result.
        return generateMockAnalysisResult(productName, productUrl);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'A simulation error occurred';
        console.error("[Mastermind] Mock analysis failed:", error);
        ANALYSIS_STAGES.forEach(stageInfo => onProgress(stageInfo.agent, 'failed', errorMessage));
        throw error;
    }
};

export const enhanceHtmlContent = async (
    productName: string,
    productUrl: string,
    analysisResult: AnalysisResult,
    currentHtml: string,
    feedback: string
): Promise<string> => {
    await sleep(1500); // Simulate processing time
    console.log(`[Enhancement Agent] MOCK enhancing ${productName} with feedback: "${feedback}"`);
    const enhancementNotice = `
<!-- AI ENHANCEMENT APPLIED -->
<div style="position: fixed; bottom: 10px; left: 10px; background-color: #dbeafe; color: #1e3a8a; padding: 12px; border-radius: 8px; border: 1px solid #93c5fd; font-family: sans-serif; z-index: 1000; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
  <strong>Agent Note:</strong> Enhancement based on feedback "${feedback}" has been applied.
</div>
`;
    if (currentHtml.includes('</body>')) {
        return currentHtml.replace('</body>', `${enhancementNotice}</body>`);
    }
    return currentHtml + enhancementNotice;
};

export const generateImprovementSuggestions = async (
    productName: string,
    analysisResult: AnalysisResult,
): Promise<string[]> => {
    await sleep(1200); // Simulate processing time
    console.log(`[Improvement Agent] MOCK generating suggestions for ${productName}`);
    return [
        `Add a "Customer Testimonials" section to build social proof.`,
        `Create a video review demonstrating the key features of the ${productName}.`,
        `Optimize the main hero image with a higher-resolution photo.`,
        `Incorporate a comparison table against its top 2 competitors.`,
    ].sort(() => 0.5 - Math.random()); // Randomize order for variety
};

export const runTrendSpottingAgent = async (): Promise<string[]> => {
    await sleep(1000);
    console.log('[Content Strategist] MOCK searching for trends...');
    return [
        "The Ultimate Guide to Portable Projectors for Movie Nights",
        `A Deep Dive into the Latest Noise-Cancelling Headphones of ${new Date().getFullYear()}`,
        "Are Smart Rings the Future of Wearable Tech?",
        "Comparing the Top 3 Budget-Friendly Drones for Beginners",
        "The Rise of AI-Powered Personal Assistants: What You Need to Know",
    ];
};

const generateMockArticleHtml = (topic: string): string => {
    return `
<article class="prose lg:prose-xl mx-auto">
    <h2>Introduction to ${topic}</h2>
    <p>In the world of tech, the topic of <strong>${topic}</strong> has become increasingly prevalent. This article will explore the various facets of this trend, offering insights and analysis from our expert AI agents.</p>
    <p>Our analysis indicates a significant shift in consumer interest towards this area. We've processed thousands of data points to bring you a clear, concise overview of what matters most.</p>
    <h3>Key Considerations</h3>
    <p>When evaluating products or trends in this space, our agents focus on several key metrics. Here are the most important ones to consider:</p>
    <ul>
        <li>Factor One: Performance and Real-World Speed</li>
        <li>Factor Two: Cost-Effectiveness and Long-Term Value</li>
        <li>Factor Three: User Experience and Overall Design</li>
    </ul>
    <p>Ultimately, the decision rests on individual needs and preferences. However, by understanding the core components of ${topic}, consumers can make a more informed choice.</p>
    <blockquote>"The future is already here – it's just not evenly distributed." This quote perfectly encapsulates the current state of ${topic}.</blockquote>
    <h3>Our Conclusion</h3>
    <p>In conclusion, ${topic} represents a significant shift in the market. Its impact will likely be felt for years to come. As the technology matures, we can expect even more innovation in this exciting space. Stay tuned for our deep-dive reviews on specific products in this category.</p>
</article>
    `;
};


export const generateTrendArticleAgent = async (topic: string): Promise<ArticleAnalysisResult> => {
    await sleep(3000); // Simulate longer generation time
    console.log(`[Article Agent] MOCK generating article for topic: "${topic}"`);
    return {
        title: topic,
        html_content: generateMockArticleHtml(topic),
        suggested_categories: ['Technology', 'Guides', 'Reviews'].slice(0, Math.floor(Math.random() * 2) + 2), // 2-3 categories
    };
};

export const generateArticleImprovementSuggestions = async (
    articleAnalysis: ArticleAnalysisResult,
): Promise<string[]> => {
    await sleep(1000);
    console.log(`[Improvement Agent] MOCK generating article suggestions for "${articleAnalysis.title}"`);
    return [
        `Enhance SEO by adding a section on "Frequently Asked Questions" about the topic.`,
        `Embed a relevant YouTube video to increase visitor engagement and time-on-page.`,
        `Improve readability by using more subheadings and shorter paragraphs.`,
    ];
};

export const enhanceArticleContent = async (
    currentAnalysis: ArticleAnalysisResult,
    feedback: string
): Promise<ArticleAnalysisResult> => {
    await sleep(1500);
    console.log(`[Enhancement Agent] MOCK enhancing article "${currentAnalysis.title}" with feedback.`);
    const enhancementNotice = `<h3>Editor's Note: Enhancement Applied</h3><p><em>Based on user feedback ("${feedback}"), this section has been updated by our AI agent to provide more clarity.</em></p><hr>`;
    return {
        ...currentAnalysis,
        html_content: `${enhancementNotice}${currentAnalysis.html_content}`,
    };
};


export const enhanceArticleWithAllSuggestions = async (
    currentAnalysis: ArticleAnalysisResult,
    suggestions: string[]
): Promise<ArticleAnalysisResult> => {
    await sleep(2000);
    console.log(`[Enhancement Agent] MOCK applying all suggestions to "${currentAnalysis.title}".`);
    const suggestionsHtml = `
        <div style="padding: 1rem; background-color: #eef2ff; border-left: 4px solid #4f46e5; margin: 1rem 0; font-family: sans-serif;">
            <h4 style="font-weight: bold; color: #312e81; margin-top: 0;">AI Enhancements Applied</h4>
            <ul style="list-style-type: disc; margin-left: 1.5rem; padding-left: 0.5rem;">
                ${suggestions.map(s => `<li>${s}</li>`).join('')}
            </ul>
        </div>
    `;
    return {
        ...currentAnalysis,
        title: `${currentAnalysis.title.replace(' [Fully Enhanced]', '')} [Fully Enhanced]`,
        html_content: `${suggestionsHtml}${currentAnalysis.html_content}`,
    };
};
