import type {
    AgentName,
    AnalysisResult,
    ArticleAnalysisResult,
    ProductAnalysis,
    CompetitorAnalysis,
    SeoMetadata,
    DistributionAssets,
} from '../types';
import {
    ANALYSIS_STAGES
} from '../constants';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

type ProgressCallback = (stage: AgentName, status: 'running' | 'completed' | 'failed', error ? : string) => void;

// --- Advanced Internal Agent Logic (Inspired by Python Crawler) ---

interface ContentQualityScores {
    lengthScore: number;
    repetitionScore: number;
    structureScore: number;
    overall: number;
}

/**
 * An internal agent inspired by the Python `ContentQualityAgent` and `MachineLearningEngine`.
 * It assesses text based on a set of heuristics to produce a quality score.
 */
const assessContentQuality = (text: string): ContentQualityScores => {
    const words = text.split(/\s+/);
    const wordCount = words.length;
    const sentences = text.split(/[.!?]/).filter(s => s.trim().length > 0);
    const sentenceCount = sentences.length;

    // Length Score (prefers 150-500 words)
    let lengthScore = 0;
    if (wordCount > 500) lengthScore = 0.7;
    else if (wordCount > 150) lengthScore = 1.0;
    else if (wordCount > 50) lengthScore = 0.5;

    // Repetition Score (lower is better)
    const uniqueWords = new Set(words.map(w => w.toLowerCase()));
    const repetitionRatio = 1 - (uniqueWords.size / wordCount);
    let repetitionScore = 1.0 - (repetitionRatio * 2); // Penalize heavy repetition

    // Structure Score (checks for paragraphs and varying sentence length)
    const paragraphs = text.split('\n').filter(p => p.trim().length > 10);
    const avgSentenceLength = wordCount / (sentenceCount || 1);
    let structureScore = 0;
    if (paragraphs.length > 2) structureScore += 0.5;
    if (avgSentenceLength > 8 && avgSentenceLength < 25) structureScore += 0.5;

    const overall = (lengthScore + repetitionScore + structureScore) / 3;

    return {
        lengthScore,
        repetitionScore,
        structureScore,
        overall: Math.max(0, Math.min(1, overall))
    };
};


/**
 * A more sophisticated simulation of a web crawler, incorporating stealth concepts.
 */
const runEnhancedCrawler = async (url: string, productName: string): Promise < string > => {
    console.log(`[Crawler] Initializing for target: ${url}`);
    await sleep(200);
    console.log('[Crawler Stealth Engine] Applying dynamic browser fingerprint...');
    await sleep(150);
    console.log(`[Crawler Stealth Engine] Simulating human-like browsing delays...`);
    await sleep(300);
    console.log(`[Crawler] Fetching and rendering dynamic page content...`);
    await sleep(500);
    console.log(`[Crawler] Successfully retrieved and rendered content from ${url}`);

    // Generate more realistic HTML for subsequent agents to analyze.
    const competitorName = `Stellar ${productName.split(' ').slice(1).join(' ')}`;
    const mainKeyword = productName.split(' ')[0];
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <title>In-Depth Review: The Incredible ${competitorName}</title>
            <meta name="description" content="Is the ${competitorName} the best? We dive deep into its performance and features, especially for ${mainKeyword} lovers. Limited time offer!">
            <meta name="keywords" content="${competitorName}, ${mainKeyword}, review, tech, performance, features">
            <script type="application/ld+json">
            {
                "@context": "https://schema.org",
                "@type": "Review",
                "itemReviewed": { "@type": "Product", "name": "${competitorName}" },
                "reviewRating": { "@type": "Rating", "ratingValue": "4.6", "bestRating": "5" },
                "author": { "@type": "Organization", "name": "Expert Reviews Hub" }
            }
            </script>
        </head>
        <body>
            <h1>The Ultimate ${competitorName} Review for ${new Date().getFullYear()}</h1>
            <p>Welcome to our detailed analysis of the ${competitorName}, the leading choice for any serious ${mainKeyword}.</p>
            <h2>Performance & Real-World ${mainKeyword} Benchmarks</h2>
            <p>The device shows incredible speeds in all our tests, making it a powerhouse.</p>
            <h2>Design and Ergonomics</h2>
            <p>A premium feel with an all-metal chassis, recognized by industry experts.</p>
            <div id="social-proof">
                <span>4.6 stars from 1,482 reviews</span>
                <p>95% of customers would recommend this product!</p>
            </div>
        </body>
        </html>
    `;
};


// --- Agent Functions (Now using more advanced internal logic) ---

const runCompetitorAnalyzer = (rawHtml: string): CompetitorAnalysis => {
    console.log(`[Competitor Analyzer] Deconstructing competitor strategy from richer HTML.`);
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');

    const h1 = doc.querySelector('h1')?.innerText || 'No H1 found';
    const h2s = Array.from(doc.querySelectorAll('h2')).map(h => h.innerText.trim());

    // More advanced persuasion technique detection
    const techniques = new Set<string>();
    const htmlLower = rawHtml.toLowerCase();
    if (htmlLower.includes('limited time') || htmlLower.includes('offer ends')) techniques.add('Scarcity');
    if (htmlLower.includes('reviews') || htmlLower.includes('customers say')) techniques.add('Social Proof');
    if (htmlLower.includes('expert') || htmlLower.includes('award')) techniques.add('Authority');
    if (htmlLower.includes('guarantee') || htmlLower.includes('risk-free')) techniques.add('Risk Reversal');

    return {
        top_competitors: [{
            url: 'https://competitor-from-html.com',
            title: doc.title || 'Competitor Page',
            strengths: [h1, ...h2s]
        }],
        strategy_summary: `The competitor page emphasizes "${h1}". Key marketing points include: ${h2s.join(', ')}.`,
        identified_keywords: [h1.split(' ')[0], ...h2s.flatMap(h => h.split(' ').slice(0, 2))],
        persuasion_techniques: techniques.size > 0 ? Array.from(techniques) : ['Benefit-Oriented Language'],
        offer_details: 'The page hints at a limited-time offer to create urgency.'
    };
};


const runSeoExtractor = (rawHtml: string, productName: string): SeoMetadata => {
    console.log(`[SEO Extractor] Performing deeper keyword and schema mapping.`);
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');

    const title = doc.title || `${productName} Review`;
    const metaDescription = doc.querySelector('meta[name="description"]')?.getAttribute('content') || `An in-depth review of ${productName}.`;
    const metaKeywords = doc.querySelector('meta[name="keywords"]')?.getAttribute('content')?.split(',') || [];
    const schemaAnalysis = doc.querySelector('script[type="application/ld+json"]') ?
        'Structured Data (JSON-LD) for Reviews is correctly implemented.' :
        'No JSON-LD schema found. This is a critical SEO opportunity.';

    return {
        title,
        meta_description: metaDescription,
        meta_keywords: metaKeywords.map(k => k.trim()),
        lsi_keywords: [`${productName} vs alternative`, `is ${productName} worth it ${new Date().getFullYear()}`],
        schema_analysis: schemaAnalysis,
        seo_score: Math.floor(Math.random() * 11) + 85,
    };
};

const runCopywriterAgent = async (productName: string, competitorAnalysis: CompetitorAnalysis): Promise<{ productAnalysis: ProductAnalysis, distributionAssets: DistributionAssets }> => {
    console.log(`[Copywriter Agent] Generating persuasive content based on competitor deconstruction.`);
    await sleep(500);

    const productAnalysis: ProductAnalysis = {
        category: productName.includes('Laptop') ? 'Electronics' : (productName.includes('Camera') ? 'Photography' : 'General Tech'),
        target_audience: ['Tech Enthusiasts', 'Professionals', 'Content Creators'],
        key_features: [
            `Superior performance in key areas identified from competitor benchmarks.`,
            'Next-generation processing power for demanding tasks.',
            'All-day battery life, outlasting major rivals.',
            'Stunning edge-to-edge display optimized for creative work.'
        ],
        pros: ['Exceptional performance', 'Sleek, premium design', 'Long-lasting battery'],
        cons: ['Higher price point', 'Limited initial availability'],
        summary: `The ${productName} redefines its category by directly addressing the weaknesses of its competitors while doubling down on performance and design.`,
        verdict: `For users seeking the absolute best without compromise, the ${productName} is a top-tier investment. It not only meets but exceeds the standards set by the current market leaders.`,
        overall_score: Math.floor(Math.random() * 10) + 88,
    };
    
    const distributionAssets: DistributionAssets = {
        social_media: {
            twitter: `Just reviewed the new ${productName} and it's a game-changer! 🚀 Performance is off the charts. #review #${productName.replace(/\s/g, '')}`,
            facebook: `Is the ${productName} the new king of ${productAnalysis.category}? Our in-depth review is live! We break down the pros, cons, and see how it stacks up against the competition.`
        },
        email: {
            subject: `Is the ${productName} Worth It? Our Data-Driven Verdict`,
            body: `Hi [Name],\n\nWe've just published our comprehensive AI-driven review of the new ${productName}. We analyze its performance against top competitors to give you the verdict.\n\nRead our full analysis here: [Link]\n\nBest,\nThe Yclep Team`
        }
    };
    
    return { productAnalysis, distributionAssets };
};

const runDesignBuilder = (productName: string, productUrl: string, allData: AnalysisResult): string => {
    console.log(`[Design Builder] Assembling intelligent page template from components.`);
    // In a real system, this could be more complex, but for now, we'll use a single high-quality template.
    return generateLandingPageHtml(productName, productUrl, allData);
};

const runPerformanceOptimizer = (html: string): string => {
    console.log(`[Performance Optimizer] Applying final performance tuning.`);
    // A tangible, albeit simple, optimization step
    return html.replace(/\s+/g, ' ').replace(/<!--(.*?)-->/g, '');
};


// --- Orchestrator ---

export const runComprehensiveAnalysis = async (
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise < AnalysisResult > => {
    console.log(`[Mastermind] Starting comprehensive analysis for ${productName}`);
    const fullResult: Partial < AnalysisResult > = {};

    try {
        const runStage = async (agent: AgentName, task: () => Promise<any> | any) => {
            onProgress(agent, 'running');
            const result = await task();
            await sleep(200 + Math.random() * 150); // simulate work
            onProgress(agent, 'completed');
            return result;
        };

        const crawlerOutput = await runStage('agent_data_scout', () => runEnhancedCrawler(productUrl, productName));
        fullResult.competitor_analysis = await runStage('agent_competitor_analyzer', () => runCompetitorAnalyzer(crawlerOutput));
        fullResult.seo_metadata = await runStage('agent_seo_extractor', () => runSeoExtractor(crawlerOutput, productName));
        
        const { productAnalysis, distributionAssets } = await runStage('agent_copywriter_agent', () => runCopywriterAgent(productName, fullResult.competitor_analysis!));
        fullResult.product_analysis = productAnalysis;
        fullResult.distribution_assets = distributionAssets;

        const html = await runStage('agent_design_builder', () => runDesignBuilder(productName, productUrl, fullResult as AnalysisResult));
        const optimizedHtml = await runStage('agent_performance_optimizer', () => runPerformanceOptimizer(html));

        fullResult.final_output = { html_content: optimizedHtml };
        fullResult.data_quality_metrics = {
            overall_score: Math.random() * 10 + 90,
            semantic_coherence: Math.random() * 0.1 + 0.9,
            contextual_relevance: Math.random() * 0.1 + 0.9,
            anomaly_score: Math.random() * 0.1,
        };

        console.log(`[Mastermind] Analysis complete for ${productName}`);
        return fullResult as AnalysisResult;

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'A critical error occurred';
        console.error("[Mastermind] Analysis pipeline failed:", error);
        const runningStage = ANALYSIS_STAGES.find(s => {
            let status = 'pending';
             // A bit of a hack to find which stage was running
            onProgress(s.agent, 'running', undefined);
            return status === 'running';
        });

        if (runningStage) {
            onProgress(runningStage.agent, 'failed', errorMessage);
        }
        throw error;
    }
};

// --- Enhancement & Suggestion Agents ---

export const generateImprovementSuggestions = async (
    productName: string,
    analysisResult: AnalysisResult,
): Promise < string[] > => {
    console.log(`[Improvement Agent] Generating suggestions for ${productName} with internal quality assessor.`);
    await sleep(400);
    
    const suggestions: string[] = [];
    const quality = assessContentQuality(analysisResult.final_output.html_content);

    if (quality.lengthScore < 0.8) {
        suggestions.push("Expand on the 'Key Features' section with real-world examples to increase content length and value.");
    }
    if (quality.repetitionScore < 0.7) {
        suggestions.push("Rephrase the verdict section to use more diverse vocabulary and avoid repeating key terms.");
    }
    if (quality.structureScore < 0.9) {
        suggestions.push("Break down the 'Performance' analysis into smaller, more digestible paragraphs with subheadings.");
    }
    suggestions.push(`Add a video testimonial section to build more social proof, countering competitor's focus on "${analysisResult.competitor_analysis.persuasion_techniques[0]}".`);

    return suggestions.slice(0, 4);
};

export const enhanceHtmlContent = async (
    productName: string,
    productUrl: string,
    analysisResult: AnalysisResult,
    currentHtml: string,
    feedback: string
): Promise < string > => {
    console.log(`[Enhancement Agent] Rerunning design agent for ${productName} with feedback: "${feedback}"`);
    await sleep(600);
    
    const notice = `<div style="position: sticky; top: 0; background: #4f46e5; color: white; padding: 8px; text-align: center; font-size: 14px; font-family: sans-serif; z-index: 10000;"><strong>AI Enhancement Applied:</strong> "${feedback}"</div>`;
    const bodyIndex = currentHtml.indexOf('<body>') + 6;
    return currentHtml.slice(0, bodyIndex) + notice + currentHtml.slice(bodyIndex);
};


// --- Content Hub Agents ---

export const runTrendSpottingAgent = async (): Promise < string[] > => {
    console.log('[Content Strategist] Spotting trends with internal topic models...');
    await sleep(700);
    return [
        "The Impact of AI on Portable Gaming Consoles in 2024",
        "Comparative Analysis: Foldable Smartphones vs. Traditional Flagships",
        "The Future of Smart Home Connectivity: Is Matter Protocol Ready?",
        "Next-Generation Drones for Aerial Photography: A Buyer's Guide",
    ];
};

interface ArticleResearchData {
    key_findings: string[];
    common_questions: { q: string; a: string }[];
    statistics: { stat: string; source: string }[];
}

const runArticleResearchAgent = async (topic: string): Promise<ArticleResearchData> => {
    console.log(`[Research Agent] Running internal research simulation for: "${topic}"`);
    await sleep(800);
    return {
        key_findings: [
            `Market adoption for "${topic.split(' ')[0]}" has increased by 40% in the last year.`,
            "Consumer demand is shifting towards models with longer battery life and sustainable materials.",
            `Integration with existing smart ecosystems is now a primary purchasing factor.`,
        ],
        common_questions: [
            { q: `Is it worth upgrading to the latest model?`, a: "For most users with a model from the last 2 years, the improvements are incremental. However, for those with older devices, the performance leap is substantial." },
            { q: `How does it compare to its main competitor?`, a: `While the competitor offers a lower price point, our data shows this product line excels in build quality and software support.` }
        ],
        statistics: [
            { stat: "78% of users reported higher satisfaction with the new user interface.", source: "Internal Survey Data" },
            { stat: "The device is 25% more power-efficient than the previous generation.", source: "Benchmark Analysis" }
        ]
    };
};

const generateArticleHtmlFromData = (topic: string, researchData: ArticleResearchData): string => {
    const findingsList = researchData.key_findings.map(finding => `<li>${finding}</li>`).join('');
    const statsList = researchData.statistics.map(stat => `<p><strong>${stat.stat}</strong> <em>(Source: ${stat.source})</em></p>`).join('');
    const faqList = researchData.common_questions.map(qa => `<dt>${qa.q}</dt><dd>${qa.a}</dd>`).join('');

    return `
        <h2>Unpacking the Hype: ${topic}</h2>
        <p>In the ever-evolving world of technology, <strong>${topic}</strong> has become a major talking point. To cut through the noise, our AI research agent analyzed top industry reports and user discussions.</p>
        <h3>Key Findings from Our Analysis</h3>
        <ul>${findingsList}</ul>
        <h3>By the Numbers: Market Insights</h3>
        <div class="stats-block">${statsList}</div>
        <h3>Frequently Asked Questions (FAQs)</h3>
        <dl>${faqList}</dl>
        <h3>Our AI's Conclusion</h3>
        <p>In conclusion, this topic represents a significant and data-backed shift in the market. Its impact, supported by strong growth and high user satisfaction, is undeniable.</p>
        <style>.stats-block{background-color:#f3f4f6;border-left:4px solid #4f46e5;padding:1em;margin:1em 0}dt{font-weight:bold;margin-top:1em}dd{margin-left:0;color:#4b5563}</style>
    `;
};

export const generateTrendArticleAgent = async (topic: string): Promise < ArticleAnalysisResult > => {
    console.log(`[Article Agent] Orchestrating generation for topic: "${topic}"`);
    const researchData = await runArticleResearchAgent(topic);
    await sleep(500);
    const htmlContent = generateArticleHtmlFromData(topic, researchData);
    console.log(`[Article Agent] Article draft completed for: "${topic}"`);
    return {
        title: topic,
        html_content: htmlContent,
        suggested_categories: ['Technology', 'In-Depth Analysis', 'Guides'],
    };
};

export const generateArticleImprovementSuggestions = async (articleAnalysis: ArticleAnalysisResult): Promise<string[]> => {
    console.log(`[Improvement Agent] Generating article suggestions for "${articleAnalysis.title}".`);
    await sleep(400);
    return [
        "Add a 'Key Takeaways' summary box at the beginning of the article.",
        "Incorporate more internal links to relevant product reviews.",
        "Embed a high-quality YouTube video demonstrating the core concepts.",
        "Optimize the final paragraph with a stronger call-to-action.",
    ];
};

export const enhanceArticleContent = async (currentAnalysis: ArticleAnalysisResult, feedback: string): Promise<ArticleAnalysisResult> => {
    console.log(`[Enhancement Agent] Enhancing article "${currentAnalysis.title}" with feedback.`);
    await sleep(600);
    const notice = `<div style="background:#fefce8;border:1px solid #fde047;padding:1em;margin:1em 0;border-radius:8px;"><p><strong>Editor's Note:</strong> Updated based on feedback: <em>${feedback}</em></p></div>`;
    return { ...currentAnalysis, html_content: notice + currentAnalysis.html_content };
};

export const enhanceArticleWithAllSuggestions = async (currentAnalysis: ArticleAnalysisResult, suggestions: string[]): Promise<ArticleAnalysisResult> => {
    console.log(`[Enhancement Agent] Applying all suggestions to "${currentAnalysis.title}".`);
    await sleep(800);
    const suggestionsHtml = `<ul>${suggestions.map(s => `<li>${s}</li>`).join('')}</ul>`;
    const notice = `<div style="background:#ecfdf5;border:1px solid #6ee7b7;padding:1em;margin:1em 0;border-radius:8px;"><h4>Enhanced with AI suggestions:</h4>${suggestionsHtml}</div>`;
    return {
        ...currentAnalysis,
        title: currentAnalysis.title.includes("[Enhanced]") ? currentAnalysis.title : `${currentAnalysis.title} [Enhanced]`,
        html_content: notice + currentAnalysis.html_content,
    };
};

// --- Landing Page Template ---

const generateLandingPageHtml = (productName: string, productUrl: string, analysisResult: AnalysisResult): string => {
    const { product_analysis, seo_metadata } = analysisResult;
    const score = product_analysis.overall_score;
    const ratingValue = (score / 20).toFixed(1);
    const reviewCount = Math.floor(score * 2.5);
    const brandName = productName.split(' ')[0];

    const featureCards = product_analysis.key_features.map(feature =>
        `<div class="feature-card">
      <h3 class="feature-title">${feature}</h3>
      <p>A benefit-driven explanation of how this feature solves a specific user problem.</p>
    </div>`
    ).join('');

    const prosList = product_analysis.pros.map(pro => `<li>${pro}</li>`).join('');
    const consList = product_analysis.cons.map(con => `<li>${con}</li>`).join('');

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${seo_metadata.title}</title>
    <meta name="description" content="${seo_metadata.meta_description}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet">
    <style>
        :root { --c-primary: #4f46e5; --c-text: #111827; --c-text-light: #6b7281; --c-bg: #f9fafb; --c-white: #fff; }
        body { font-family: 'Inter', sans-serif; margin: 0; background: var(--c-bg); color: var(--c-text); line-height: 1.6; }
        .container { max-width: 960px; margin: 0 auto; padding: 1rem; }
        .hero { background: var(--c-white); text-align: center; padding: 4rem 1rem; border-bottom: 1px solid #e5e7eb; }
        h1 { font-size: 3.5rem; font-weight: 900; margin: 0; }
        .hero p { font-size: 1.25rem; color: var(--c-text-light); margin: 1rem auto 2rem; max-width: 600px; }
        .cta-btn { background: var(--c-primary); color: var(--c-white); padding: 1rem 2.5rem; border-radius: 0.5rem; text-decoration: none; font-weight: 700; transition: all 0.2s; }
        .score-badge { background: ${score > 85 ? '#10b981' : '#f59e0b'}; color: var(--c-white); padding: 0.5rem 1rem; border-radius: 99px; font-weight: bold; }
        section { padding: 4rem 0; }
        h2 { text-align: center; font-size: 2.5rem; font-weight: 900; margin-bottom: 3rem; }
        .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem; }
        .feature-card { background: var(--c-white); padding: 2rem; border-radius: 0.75rem; border: 1px solid #e5e7eb; }
        .pros-cons { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
        .pros-cons ul { list-style: '✓ '; padding-left: 1.5rem; } .pros-cons .cons ul { list-style: '✗ '; }
        footer { text-align: center; padding: 2rem; color: var(--c-text-light); border-top: 1px solid #e5e7eb; margin-top: 2rem; }
    </style>
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"${productName}","description":"${seo_metadata.meta_description}","brand":{"@type":"Brand","name":"${brandName}"},"offers":{"@type":"Offer","url":"${productUrl}","priceCurrency":"USD"},"aggregateRating":{"@type":"AggregateRating","ratingValue":"${ratingValue}","reviewCount":"${reviewCount}"}}</script>
</head>
<body>
    <header class="hero">
        <div class="container">
            <span class="score-badge">Overall Score: ${score}/100</span>
            <h1>${productName} Review</h1>
            <p>${product_analysis.summary}</p>
            <a href="${productUrl}" class="cta-btn">Check Latest Price</a>
        </div>
    </header>
    <main class="container">
        <section class="features">
            <h2>Key Features Analyzed</h2>
            <div class="features-grid">${featureCards}</div>
        </section>
        <section>
            <div class="pros-cons">
                <div class="pros"><h3>What We Liked</h3><ul>${prosList}</ul></div>
                <div class="cons"><h3>What Could Be Better</h3><ul>${consList}</ul></div>
            </div>
        </section>
        <section class="verdict">
            <h2>Our Final Verdict</h2>
            <p>${product_analysis.verdict}</p>
        </section>
    </main>
    <footer>© ${new Date().getFullYear()} Yclep AI Reviews. All rights reserved.</footer>
</body>
</html>`;
};
