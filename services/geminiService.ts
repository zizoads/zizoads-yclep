import type {
    AgentName,
    AnalysisResult,
    ArticleAnalysisResult,
} from '../types';
import { ANALYSIS_STAGES } from '../constants';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- MOCK DATA GENERATORS ---

const createMockAnalysisResult = (productName: string, productUrl: string): AnalysisResult => ({
    product_analysis: {
        category: 'Tech Gadgets',
        target_audience: ['Tech Enthusiasts', 'Professionals', 'Students'],
        key_features: ['Long Battery Life', '4K Display', 'Lightweight Design', 'Fast Charging'],
        pros: ['Excellent performance for the price.', 'Premium build quality.', 'Vibrant and color-accurate screen.'],
        cons: ['Gets warm under heavy load.', 'Limited port selection.'],
        summary: `The ${productName} is a powerful and versatile device that offers a premium experience for a mid-range price. It excels in performance and display quality, making it ideal for both work and entertainment.`,
        verdict: `A top contender in its category. If you're looking for a high-performance machine without breaking the bank, the ${productName} is an excellent choice.`,
        overall_score: 88,
    },
    competitor_analysis: {
        top_competitors: [
            { url: 'https://competitor.com/a', title: 'Competitor A', strengths: ['Better brand recognition', 'Slightly longer battery life'] },
            { url: 'https://competitor.com/b', title: 'Competitor B', strengths: ['More affordable', 'Wider color options'] },
        ],
        strategy_summary: 'Competitors focus on either brand loyalty or aggressive pricing. The key opportunity is to highlight superior performance and features at a competitive price point.',
        identified_keywords: [`${productName} review`, `best ${productName}`, `buy ${productName}`, `competitor a vs ${productName}`],
    },
    seo_metadata: {
        title: `${productName} Review (2024): Is It Worth the Hype?`,
        meta_description: `Our in-depth review of the ${productName}. We cover performance, features, pros, cons, and see how it stacks up against the competition. Find out if this is the right device for you.`,
        meta_keywords: [productName, 'review', 'performance', 'comparison', 'tech'],
        seo_score: 92,
    },
    data_quality_metrics: {
        overall_score: 95,
        semantic_coherence: 0.98,
        contextual_relevance: 0.96,
        anomaly_score: 0.05,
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
      </head>
      <body class="bg-gray-100 font-sans">
        <div class="container mx-auto p-8">
          <header class="text-center mb-8">
            <h1 class="text-4xl font-bold text-gray-900">${productName} Review</h1>
            <p class="text-gray-600">A Deep Dive by Yclep's AI Mastermind</p>
          </header>
          <main class="bg-white p-8 rounded-lg shadow-lg">
            <h2 class="text-2xl font-semibold mb-4">AI Verdict</h2>
            <p class="mb-6 border-l-4 border-indigo-500 pl-4">A top contender in its category. If you're looking for a high-performance machine without breaking the bank, the ${productName} is an excellent choice.</p>
            <a href="${productUrl}" class="inline-block bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700">Check Price Now</a>
          </main>
        </div>
      </body>
      </html>
    `,
    },
    distribution_assets: {
        social_media: {
            twitter: `Just reviewed the ${productName} and it's a game-changer! 🚀 Incredible performance and a stunning display. Read our full AI-driven analysis! #${productName} #TechReview`,
            facebook: `Is the new ${productName} worth your money? We put it through our AI analysis pipeline to find out! From performance benchmarks to competitor comparisons, our latest review covers everything you need to know before you buy. Check it out!`,
        },
        email: {
            subject: `Our In-Depth Review of the ${productName} is Here!`,
            body: `Hi there,\n\nOur AI Mastermind has completed its analysis of the highly anticipated ${productName}, and the results are in. We've broken down its key features, performance, and value to help you make an informed decision.\n\nRead the full review on our site to see why it scored an impressive 88/100!`,
        },
    },
});

type ProgressCallback = (stage: AgentName, status: 'running' | 'completed' | 'failed', error?: string) => void;

// Orchestrator: Manages the multi-agent pipeline
export const runComprehensiveAnalysis = async (
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<AnalysisResult> => {
    console.log(`[Mastermind] Starting analysis for ${productName}`);
    try {
        for (const stageInfo of ANALYSIS_STAGES) {
            onProgress(stageInfo.agent, 'running');
            await sleep(1200); // Simulate work for this stage
            onProgress(stageInfo.agent, 'completed');
        }

        console.log(`[Mastermind] Analysis complete for ${productName}`);
        return createMockAnalysisResult(productName, productUrl);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        console.error("[Mastermind] Analysis failed:", error);
        // Fail any remaining stages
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
    await sleep(1500); // Simulate enhancement process
    const enhancementComment = `\n<!-- AI Mastermind Enhancement Applied: ${feedback.replace(/-->/g, '')} -->\n`;
    if (currentHtml.includes('</body>')) {
        return currentHtml.replace('</body>', `${enhancementComment}</body>`);
    }
    return currentHtml + enhancementComment;
};

export const generateImprovementSuggestions = async (
    productName: string,
    analysisResult: AnalysisResult,
): Promise<string[]> => {
    await sleep(1000); // Simulate suggestion generation
    return [
        `Add a section comparing the "${productName}" directly against its top two competitors.`,
        `Create a "Who is this product for?" section to better target the audience.`,
        `Rewrite the main headline to be more engaging and include the keyword 'best value'.`,
        `Embed a video review from a trusted source.`,
    ];
};

export const runTrendSpottingAgent = async (): Promise<string[]> => {
    await sleep(1500); // Simulate trend spotting
    return [
        "The Rise of AI-Powered Home Assistants: Are They Worth It?",
        "A Deep Dive into the Latest Foldable Smartphones",
        "Top 5 Noise-Cancelling Headphones for Commuters in 2024",
        "Sustainable Tech: Gadgets That Are Good for the Planet",
        "Gaming Laptops vs. Desktops: Which is Right for You?",
    ];
};

export const generateTrendArticleAgent = async (topic: string): Promise<ArticleAnalysisResult> => {
    await sleep(2500); // Simulate article generation
    return {
        title: topic,
        html_content: `
            <article class="prose lg:prose-xl mx-auto">
                <h2>Introduction to ${topic}</h2>
                <p>This is a simulated article generated by the AI Mastermind. In a real scenario, this content would be a comprehensive, well-researched piece exploring the nuances of "${topic}".</p>
                <blockquote>Here would be some key takeaways about the topic, presented in a visually distinct blockquote to draw the reader's attention.</blockquote>
                <h3>Deeper Analysis</h3>
                <p>The article would continue with several sections, providing in-depth analysis, expert opinions (synthesized by the AI), and factual data to support its claims. The goal is to create content that is valuable, trustworthy, and engaging for the reader, adhering to the highest standards of quality.</p>
            </article>
        `,
        suggested_categories: ["Tech Gadgets", "Smart Home"],
    };
};

export const generateArticleImprovementSuggestions = async (
    articleAnalysis: ArticleAnalysisResult,
): Promise<string[]> => {
    await sleep(1000);
    return [
        `Improve the title to be more SEO-friendly by adding the current year.`,
        `Add an FAQ section at the end to address common reader questions.`,
        `Include a "Key Takeaways" summary box at the beginning of the article.`,
    ];
};

export const enhanceArticleContent = async (
    currentAnalysis: ArticleAnalysisResult,
    feedback: string
): Promise<ArticleAnalysisResult> => {
    await sleep(1500);
    const newHtml = currentAnalysis.html_content.replace(
        '</article>',
        `<hr><p><b>Editor's Note (Enhancement Applied):</b> ${feedback}</p></article>`
    );
    return {
        ...currentAnalysis,
        html_content: newHtml,
    };
};

export const enhanceArticleWithAllSuggestions = async (
    currentAnalysis: ArticleAnalysisResult,
    suggestions: string[]
): Promise<ArticleAnalysisResult> => {
    await sleep(2000);
    const suggestionsHtml = `
        <div style="background-color: #eef2ff; border-left: 4px solid #6366f1; padding: 1rem; margin-top: 1.5rem;">
            <h4 style="font-weight: bold; color: #4338ca;">AI Enhancements Applied:</h4>
            <ul style="list-style-type: disc; margin-left: 1.5rem;">
                ${suggestions.map(s => `<li>${s}</li>`).join('')}
            </ul>
        </div>
    `;
    const newHtml = currentAnalysis.html_content.replace(
        '</article>',
        `${suggestionsHtml}</article>`
    );
    return {
        ...currentAnalysis,
        title: `${currentAnalysis.title} [Fully Enhanced]`,
        html_content: newHtml,
    };
};
