
import { GoogleGenAI, Type } from "@google/genai";
import type {
    AgentName,
    AnalysisResult,
    ArticleAnalysisResult,
    DataQualityMetrics,
    DistributionAssets,
} from '../types';

// Helper function to create a new Gemini client instance.
// This function assumes the API key is present in the environment.
export const getGeminiClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        // This error will be caught by the component and shown to the user.
        throw new Error("Mastermind AI service is not configured. API Key is missing.");
    }
    return new GoogleGenAI({ apiKey });
};

// Define response schemas for structured JSON output from Gemini.

const analysisSchema = {
    type: Type.OBJECT,
    required: ['product_analysis', 'competitor_analysis', 'seo_metadata'],
    properties: {
        product_analysis: {
            type: Type.OBJECT,
            required: ['category', 'target_audience', 'key_features', 'pros', 'cons', 'summary', 'verdict', 'overall_score'],
            properties: {
                category: { type: Type.STRING, description: 'A single, relevant product category.' },
                target_audience: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of target audience demographics.' },
                key_features: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of key product features.' },
                pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of strengths or pros.' },
                cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of weaknesses or cons.' },
                summary: { type: Type.STRING, description: 'A concise summary of the product.' },
                verdict: { type: Type.STRING, description: 'A final verdict or recommendation.' },
                overall_score: { type: Type.INTEGER, description: 'An overall score out of 100.' },
            },
        },
        competitor_analysis: {
            type: Type.OBJECT,
            required: ['top_competitors', 'strategy_summary', 'identified_keywords'],
            properties: {
                top_competitors: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        required: ['url', 'title', 'strengths'],
                        properties: {
                            url: { type: Type.STRING },
                            title: { type: Type.STRING },
                            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                        },
                    },
                },
                strategy_summary: { type: Type.STRING },
                identified_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
        },
        seo_metadata: {
            type: Type.OBJECT,
            required: ['title', 'meta_description', 'meta_keywords', 'seo_score'],
            properties: {
                title: { type: Type.STRING },
                meta_description: { type: Type.STRING },
                meta_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                seo_score: { type: Type.INTEGER, description: 'An estimated SEO score out of 100.' },
            },
        },
    },
};

const qualitySchema = {
    type: Type.OBJECT,
    properties: {
        overall_score: { type: Type.INTEGER, description: 'A score from 0-100 representing overall data quality.' },
        semantic_coherence: { type: Type.NUMBER, description: 'A score from 0.0-1.0 for semantic coherence.' },
        contextual_relevance: { type: Type.NUMBER, description: 'A score from 0.0-1.0 for contextual relevance.' },
        anomaly_score: { type: Type.NUMBER, description: 'A score from 0.0-1.0 for data anomaly, where lower is better.' },
    },
};

const suggestionsSchema = {
    type: Type.ARRAY,
    items: { type: Type.STRING },
    description: 'A list of 3-5 improvement suggestions as strings.'
};

const trendSpottingSchema = {
    type: Type.ARRAY,
    items: { type: Type.STRING },
    description: 'A list of 5 SEO-friendly, trending article titles.'
};


const distributionSchema = {
    type: Type.OBJECT,
    properties: {
        social_media: {
            type: Type.OBJECT,
            properties: {
                twitter: { type: Type.STRING, description: 'A short, engaging tweet with relevant hashtags.' },
                facebook: { type: Type.STRING, description: 'A slightly longer, more detailed Facebook post to encourage discussion.' },
            }
        },
        email: {
            type: Type.OBJECT,
            properties: {
                subject: { type: Type.STRING, description: 'A compelling email subject line.' },
                body: { type: Type.STRING, description: 'A concise email body snippet for a newsletter, summarizing the review.' },
            }
        },
    },
};

const articleSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: 'A compelling, SEO-friendly title for the article.' },
        html_content: { type: Type.STRING, description: 'The article content as an HTML string, wrapped in a single <article> tag. It should be styled with Tailwind CSS classes but must NOT include <html>, <head>, or <body> tags.' },
        suggested_categories: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'A list of 2-3 product categories that are highly relevant to this article content, for linking to product reviews.'
        }
    }
};


type ProgressCallback = (stage: AgentName, status: 'running' | 'completed' | 'failed', error?: string) => void;

// Agent 1: Data Harvesting
const runDataHarvestingAgent = async (
    ai: GoogleGenAI,
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<string> => {
    onProgress('ai_data_harvesting', 'running');
    const prompt = `
        You are an Intelligent Data Harvester agent. Your sole purpose is to find and consolidate information about a specific product.
        Analyze the product "${productName}" from the URL "${productUrl}".
        Use Google Search to find its key features, target audience, primary selling points, and any notable praise or criticism from recent, authoritative reviews.
        Consolidate your findings into a detailed but unstructured data brief. This brief will be used by other agents for analysis. Focus on raw information extraction from real, current web sources.
    `;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });
    onProgress('ai_data_harvesting', 'completed');
    return response.text;
};

// Agent 2: Quality Filtering
const runQualityFilteringAgent = async (
    ai: GoogleGenAI,
    dataBrief: string,
    onProgress: ProgressCallback
): Promise<DataQualityMetrics> => {
    onProgress('ai_quality_filtering', 'running');
    const prompt = `
        You are a Content Quality Filtering agent. Your job is to analyze the provided data brief and assess its quality for marketing purposes.
        Provide a quality score for:
        - Overall Quality (0-100)
        - Semantic Coherence (0.0-1.0)
        - Contextual Relevance (0.0-1.0)
        - Anomaly Score (0.0-1.0, lower is better, indicating fewer weird statements)
        
        Data Brief: "${dataBrief}"

        Return only a JSON object with your scores.
    `;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: qualitySchema,
        },
    });
    onProgress('ai_quality_filtering', 'completed');
    return JSON.parse(response.text) as DataQualityMetrics;
};

// Agent 3: Semantic & SEO Analysis
const runSemanticAnalysisAgent = async (
    ai: GoogleGenAI,
    dataBrief: string,
    productName: string,
    onProgress: ProgressCallback
): Promise<Omit<AnalysisResult, 'data_quality_metrics' | 'final_output' | 'distribution_assets'>> => {
    onProgress('ai_semantic_analysis', 'running');
    const prompt = `
        You are a Deep Semantic & SEO Analysis agent. Using the following data brief about "${productName}", perform a comprehensive analysis.
        
        Data Brief: """
        ${dataBrief}
        """

        Provide a detailed breakdown including:
        1.  **Product Analysis**: A relevant category, target audience, key features, pros, cons, a summary, a final verdict, and an overall score (0-100).
        2.  **Competitor Analysis**: Identify 2-3 top competitors, their strengths, a summary of their market strategy, and a list of relevant SEO keywords.
        3.  **SEO Metadata**: Generate a compelling meta title, meta description, and a list of meta keywords for a review page about this product. Also provide an estimated SEO score (0-100).

        Return the entire analysis in a single JSON object.
    `;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: analysisSchema,
        },
    });
    onProgress('ai_semantic_analysis', 'completed');
    return JSON.parse(response.text) as Omit<AnalysisResult, 'data_quality_metrics' | 'final_output' | 'distribution_assets'>;
};

// Agent 4: HTML Generation
const runHtmlGenerationAgent = async (
    ai: GoogleGenAI,
    analysisData: Omit<AnalysisResult, 'final_output' | 'distribution_assets'>,
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<string> => {
    onProgress('ai_html_generation', 'running');
    const prompt = `
      You are a world-class SEO expert, CRO (Conversion Rate Optimization) specialist, and senior web developer, tasked with creating a high-ranking, high-converting affiliate review landing page.
      Your writing style must be human-like, expert, and trustworthy.

      Generate a complete, professional, and visually appealing HTML landing page for a review of the product "${productName}".
      Use the following detailed analysis data to craft the content and structure:
      ${JSON.stringify(analysisData, null, 2)}

      **Technical & SEO Requirements (CRITICAL):**
      1.  **Single File:** The output MUST be a single, self-contained HTML file.
      2.  **CSS:** Use Tailwind CSS via the CDN (\`<script src="https://cdn.tailwindcss.com"></script>\`) for all styling. Use a clean, modern, professional **light theme**.
      3.  **Semantic HTML:** Use proper semantic tags like \`<header>\`, \`<main>\`, \`<article>\`, \`<section>\`, \`<aside>\`, and \`<footer>\` to structure the content for maximum SEO benefit.
      4.  **Accessibility:** Ensure good color contrast. Use ARIA attributes where appropriate, for example, for buttons.
      5.  **Schema.org JSON-LD:** In the \`<head>\` section, you MUST include a \`<script type="application/ld+json">\` block. This block should contain a valid Schema.org object for a "Review" or "Product". It must include the product name, description, and an "aggregateRating" object with the "ratingValue" (overall_score) and "reviewCount" (a realistic random number like 488). This is vital for ranking.
      6.  **Meta Tags:** The HTML \`<head>\` must include the generated meta title and meta description.
      7.  **Responsiveness:** The layout must be fully responsive and look excellent on all devices.
      8.  **Performance:** No external CSS or font files other than the Tailwind CDN. Use inline SVG icons to minimize requests.

      **Content & Layout Structure (MANDATORY):**
      1.  **Header:** A simple, clean header with the site name "Yclep Reviews" and maybe breadcrumbs.
      2.  **Hero/Intro Section:** An engaging H1 title. A subheading summarizing the verdict. Prominently display the \`overall_score\` in a large, visually appealing circular badge. A primary Call-to-Action (CTA) button.
      3.  **Article Body:**
          - **Quick Verdict:** A styled box (\`<blockquote>\`) with the main verdict.
          - **Pros and Cons:** A two-column layout. Use inline SVG checkmarks for pros and 'x' marks for cons.
          - **Deep Dive into Key Features:** A detailed section using cards or styled list items to explain each feature.
          - **"Who is the ${productName} for?":** A section specifically addressing the \`target_audience\`.
          - **Competitor Landscape:** Briefly mention how it compares to competitors, building reader trust.
          - **FAQ Section:** Create a small Frequently Asked Questions (FAQ) section with 2-3 relevant questions and answers about the product to capture long-tail keywords.
      4.  **Final Verdict & CTA:** A strong concluding section that summarizes the review and provides a final, clear recommendation. Include a final, prominent CTA button.
      5.  **Affiliate Links:** All primary purchase CTAs MUST use this exact affiliate link in the href attribute: \`${productUrl}\`.
      6.  **Footer:** A simple footer with a copyright notice.

      Your final output must be ONLY the raw HTML code, starting with \`<!DOCTYPE html>\` and ending with \`</html>\`. Do not wrap it in markdown.
    `;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
    });
    onProgress('ai_html_generation', 'completed');
    // Clean potential markdown wrappers
    return response.text.replace(/^```html\s*|```\s*$/g, '').trim();
};

// Agent 5: Distribution Content Generation
const runDistributionContentAgent = async (
    ai: GoogleGenAI,
    analysisData: Omit<AnalysisResult, 'distribution_assets'>,
    productName: string,
    onProgress: ProgressCallback
): Promise<DistributionAssets> => {
    onProgress('ai_distribution_content_generation', 'running');
    const prompt = `
        You are a Smart Publisher & Distributor agent. Your expertise is in crafting compelling marketing copy for various channels.
        Based on the comprehensive analysis of "${productName}", generate a set of marketing assets to promote its review page.
        
        Analysis Data:
        ${JSON.stringify(analysisData, null, 2)}
        
        Create the following assets:
        1.  **Social Media Posts**:
            - A short, punchy tweet for Twitter with relevant hashtags.
            - A slightly longer, more engaging post for Facebook.
        2.  **Email Newsletter Snippet**:
            - A compelling subject line.
            - A concise body paragraph summarizing the review and encouraging a click-through.
            
        Return the assets in a single, valid JSON object.
    `;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: distributionSchema,
        },
    });
    onProgress('ai_distribution_content_generation', 'completed');
    return JSON.parse(response.text) as DistributionAssets;
};


// Orchestrator: Manages the multi-agent pipeline
export const runComprehensiveAnalysis = async (
    ai: GoogleGenAI,
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<AnalysisResult> => {
    try {
        const finalResult: Partial<AnalysisResult> = {};

        // Stage 1: Harvest raw data
        const harvestedDataBrief = await runDataHarvestingAgent(ai, productName, productUrl, onProgress);
        
        // Stage 2: Filter and score the data quality
        finalResult.data_quality_metrics = await runQualityFilteringAgent(ai, harvestedDataBrief, onProgress);

        // Stage 3: Perform deep analysis on the harvested data
        const analysisSubResult = await runSemanticAnalysisAgent(ai, harvestedDataBrief, productName, onProgress);
        finalResult.product_analysis = analysisSubResult.product_analysis;
        finalResult.competitor_analysis = analysisSubResult.competitor_analysis;
        finalResult.seo_metadata = analysisSubResult.seo_metadata;
        
        // Stage 4: Generate the final HTML content based on the full analysis
        const htmlContent = await runHtmlGenerationAgent(ai, finalResult as Omit<AnalysisResult, 'final_output' | 'distribution_assets'>, productName, productUrl, onProgress);
        finalResult.final_output = { html_content: htmlContent };

        // Stage 5: Generate distribution assets
        finalResult.distribution_assets = await runDistributionContentAgent(ai, finalResult as Omit<AnalysisResult, 'distribution_assets'>, productName, onProgress);

        return finalResult as AnalysisResult;

    } catch (error) {
        console.error("Gemini service error:", error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        // Fail all stages that might have been running or pending
        onProgress('ai_data_harvesting', 'failed', errorMessage);
        onProgress('ai_quality_filtering', 'failed', errorMessage);
        onProgress('ai_semantic_analysis', 'failed', errorMessage);
        onProgress('ai_html_generation', 'failed', errorMessage);
        onProgress('ai_distribution_content_generation', 'failed', errorMessage);
        throw error;
    }
};


export const enhanceHtmlContent = async (
    ai: GoogleGenAI,
    productName: string,
    productUrl: string,
    analysisResult: AnalysisResult,
    currentHtml: string,
    feedback: string
): Promise<string> => {
    
    const prompt = `
      You are an expert web developer and copywriter. Your task is to update an existing HTML landing page based on user feedback.
      Product Name: ${productName}
      Original Analysis Data: ${JSON.stringify(analysisResult, null, 2)}
      
      User Feedback for changes: "${feedback}"

      Current HTML code:
      \`\`\`html
      ${currentHtml}
      \`\`\`

      Please apply the requested changes from the HTML code.
      - Maintain the overall structure and content based on the original analysis.
      - Ensure the output is a single, complete, self-contained HTML file.
      - Continue using a light theme and Tailwind CSS from the CDN for styling.
      - CRITICAL: Ensure all primary call-to-action buttons correctly link to the affiliate URL: ${productUrl}.
      - Return ONLY the raw HTML code, with no extra explanations or markdown formatting like \`\`\`html.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
        });

        // The response might be wrapped in ```html ... ```, so we need to clean it.
        const cleanedHtml = response.text.replace(/^```html\s*|```\s*$/g, '').trim();
        return cleanedHtml;
    } catch (error) {
        console.error("Error enhancing HTML content:", error);
        throw error;
    }
};

export const generateImprovementSuggestions = async (
    ai: GoogleGenAI,
    productName: string,
    analysisResult: AnalysisResult,
): Promise<string[]> => {
    
    const prompt = `
      You are an expert SEO and Conversion Rate Optimization (CRO) agent.
      Based on the provided comprehensive analysis for the product '${productName}', suggest 3-5 specific, actionable improvements for its landing page.
      Frame these suggestions as if you're advising a colleague. Focus on enhancing the headline, strengthening the call-to-action, or incorporating missing keywords from the competitor analysis.
      
      Analysis Data:
      ${JSON.stringify(analysisResult, null, 2)}

      Return your response as a valid JSON array of strings. Each string in the array should be a single, complete suggestion.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
             config: {
                responseMimeType: 'application/json',
                responseSchema: suggestionsSchema,
            },
        });
        
        return JSON.parse(response.text) as string[];

    } catch (error) {
        console.error("Error generating improvement suggestions:", error);
        throw error;
    }
};

// New Agent: Proactive Trend-Spotting Agent
export const runTrendSpottingAgent = async (ai: GoogleGenAI): Promise<string[]> => {
    const prompt = `
      You are a proactive Trend-Spotting AI Agent specializing in consumer technology.
      Your mission is to identify emerging trends, popular topics, and highly-searched questions that are relevant for a tech review and affiliate marketing website.
      Use Google Search to find what's currently trending.
      
      Based on your research, generate a list of 5 compelling, SEO-friendly article titles. These titles should be designed to attract high organic traffic.
      Examples of good titles:
      - "The Ultimate Guide to Choosing a Gaming Laptop in 2024"
      - "Are Noise-Cancelling Headphones Worth It? A Deep Dive"
      - "Smart Home Showdown: Google Home vs. Amazon Alexa"

      Return your response as a valid JSON array of strings.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
            responseMimeType: 'application/json',
            responseSchema: trendSpottingSchema,
        },
    });

    return JSON.parse(response.text) as string[];
};


// New Agent: Content Strategist for Trend-Based Articles
export const generateTrendArticleAgent = async (
    ai: GoogleGenAI,
    topic: string,
): Promise<ArticleAnalysisResult> => {
    const prompt = `
      You are an Advanced Content Strategist, an expert in SEO, and an engaging writer. Your goal is to create a high-value, long-form article based on a trending topic.

      **Topic:** "${topic}"

      **Your Mission:**
      1.  **Deep Research (Mandatory):** Use Google Search to find the latest information, data, studies, and authoritative sources related to the topic. Your article MUST be evidence-based and cite sources implicitly in the text (e.g., "According to a recent study by TechCrunch...").
      2.  **Craft a Compelling Article:** Write a comprehensive, well-structured, and engaging article.
          - **Tone:** Human-like, expert, trustworthy, and easy to read.
          - **Structure:** Include an introduction, a well-organized body with subheadings (\`<h2>\`, \`<h3>\`), lists, and maybe a concluding summary table.
          - **SEO:** Naturally integrate the topic keywords. Do NOT stuff keywords. The content's quality should be the main driver for ranking.
      3.  **Identify Relevant Product Categories:** Analyze the content of the article you just wrote. Identify 2-3 specific product categories that a reader of this article would be interested in learning more about. This is for subtly linking to product reviews later.
      4.  **HTML Output (CRITICAL):**
          - The \`html_content\` MUST be a single string containing only the HTML for the article content itself.
          - It MUST be wrapped in a single parent \`<article class="prose lg:prose-xl max-w-none text-gray-700"> ... </article>\` tag.
          - Use Tailwind CSS classes for all styling (e.g., \`<h2>\`, \`<ul>\`, \`<a>\` should be styled within the prose class).
          - **DO NOT include** \`<!DOCTYPE html>\`, \`<html>\`, \`<head>\`, \`<body>\`, or any script tags like the Tailwind CDN script. The host page will provide these.

      **Output Format:**
      Return a single, valid JSON object that strictly adheres to the provided schema.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
                responseMimeType: 'application/json',
                responseSchema: articleSchema,
            },
        });
        const result = JSON.parse(response.text);
        // Clean potential markdown from the HTML part if the model accidentally adds it
        result.html_content = result.html_content.replace(/^```html\s*|```\s*$/g, '').trim();
        return result as ArticleAnalysisResult;

    } catch (error) {
        console.error("Error generating trend article:", error);
        throw error;
    }
};
