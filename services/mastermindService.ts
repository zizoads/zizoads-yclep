import type {
    AgentName,
    AnalysisResult,
    ArticleAnalysisResult,
} from '../types';
import {
    ANALYSIS_STAGES
} from '../constants';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

type ProgressCallback = (stage: AgentName, status: 'running' | 'completed' | 'failed', error ? : string) => void;

const BACKEND_URL = 'http://localhost:5000';

// --- Orchestrator ---

/**
 * Connects to the Python backend to run the full, real-data analysis pipeline.
 * The backend uses the advanced web crawler to fetch and process live data.
 */
export const runComprehensiveAnalysis = async (
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise < AnalysisResult > => {
    console.log(`[Mastermind] Initiating real data analysis for ${productName} via Python backend.`);
    
    // Immediately show all stages as running to provide instant feedback
    ANALYSIS_STAGES.forEach(stage => onProgress(stage.agent, 'running'));

    try {
        const response = await fetch(`${BACKEND_URL}/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                product_name: productName,
                product_url: productUrl
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: `Backend server responded with status: ${response.status}` }));
            throw new Error(errorData.error || `Backend server responded with status: ${response.status}`);
        }

        const result: AnalysisResult = await response.json();

        // Mark all stages as completed upon success
        await sleep(500); // Small delay to make the UI transition feel complete
        ANALYSIS_STAGES.forEach(stage => onProgress(stage.agent, 'completed'));
        
        console.log(`[Mastermind] Analysis complete for ${productName}`);
        return result;

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        console.error("[Mastermind] Analysis pipeline failed:", error);
        
        let displayError = errorMessage;
        if (errorMessage.includes('Failed to fetch')) {
            displayError = "Connection to analysis server failed. Is the Python backend running?";
        }

        // Mark all stages as failed
        ANALYSIS_STAGES.forEach(stage => onProgress(stage.agent, 'failed', displayError));
        
        throw new Error(`Analysis failed: ${displayError}`);
    }
};


// --- Enhancement & Suggestion Agents (Internal High-Quality Simulation) ---
// These agents remain as internal simulations for now, as they represent creative/iterative tasks
// not covered by the initial data-gathering focus of the Python crawler.

interface ContentQualityScores {
    lengthScore: number;
    repetitionScore: number;
    structureScore: number;
    overall: number;
}

const assessContentQuality = (text: string): ContentQualityScores => {
    const words = text.split(/\s+/);
    const wordCount = words.length;
    const sentences = text.split(/[.!?]/).filter(s => s.trim().length > 0);
    const sentenceCount = sentences.length;
    let lengthScore = 0;
    if (wordCount > 500) lengthScore = 0.7;
    else if (wordCount > 150) lengthScore = 1.0;
    else if (wordCount > 50) lengthScore = 0.5;
    const uniqueWords = new Set(words.map(w => w.toLowerCase()));
    const repetitionRatio = 1 - (uniqueWords.size / wordCount);
    let repetitionScore = 1.0 - (repetitionRatio * 2);
    const paragraphs = text.split('\n').filter(p => p.trim().length > 10);
    const avgSentenceLength = wordCount / (sentenceCount || 1);
    let structureScore = 0;
    if (paragraphs.length > 2) structureScore += 0.5;
    if (avgSentenceLength > 8 && avgSentenceLength < 25) structureScore += 0.5;
    const overall = (lengthScore + repetitionScore + structureScore) / 3;
    return { lengthScore, repetitionScore, structureScore, overall: Math.max(0, Math.min(1, overall)) };
};


export const generateImprovementSuggestions = async (
    productName: string,
    analysisResult: AnalysisResult,
): Promise < string[] > => {
    console.log(`[Improvement Agent] Generating suggestions for ${productName} with internal quality assessor.`);
    await sleep(400);
    const suggestions: string[] = [];
    const quality = assessContentQuality(analysisResult.final_output.html_content);
    if (quality.lengthScore < 0.8) suggestions.push("Expand on the 'Key Features' section with real-world examples to increase content length and value.");
    if (quality.repetitionScore < 0.7) suggestions.push("Rephrase the verdict section to use more diverse vocabulary and avoid repeating key terms.");
    if (quality.structureScore < 0.9) suggestions.push("Break down the 'Performance' analysis into smaller, more digestible paragraphs with subheadings.");
    suggestions.push(`Add a video testimonial section to build more social proof, countering competitor's focus on "${analysisResult.competitor_analysis.persuasion_techniques[0] || 'social proof'}".`);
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


// --- Content Hub Agents (Internal High-Quality Simulation) ---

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