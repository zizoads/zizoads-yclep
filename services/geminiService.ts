import { GoogleGenAI, Type } from "@google/genai";
import type {
    AgentName,
    AnalysisResult,
    ArticleAnalysisResult,
    DataQualityMetrics,
    DistributionAssets,
} from '../types';

// Helper function to create a new Gemini client instance.
const getGeminiClient = () => {
    // A new client is created for each operation to ensure the most up-to-date API key is used from the environment.
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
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
    description: 'A list of 5 SEO-friendly, trending article titles relevant to affiliate marketing topics like "home goods", "tech gadgets", "fitness supplements", or "online courses".'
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
        html_content: { type: Type.STRING, description: 'The article content as a well-structured HTML string, wrapped in a single <article> tag. It should be styled with Tailwind CSS classes for a professional look (e.g., using prose classes) but must NOT include <html>, <head>, or <body> tags.' },
        suggested_categories: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'A list of 2-3 product categories that are highly relevant to this article content, for linking to product reviews.'
        }
    }
};

const articleSuggestionsSchema = {
    type: Type.ARRAY,
    items: { type: Type.STRING },
    description: 'A list of 3-5 actionable suggestions to improve an article for SEO and engagement.'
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
    // FIX: The response.text property directly returns the string content. Parsing it as JSON is correct when responseMimeType is 'application/json'.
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
    // FIX: The response.text property directly returns the string content. Parsing it as JSON is correct when responseMimeType is 'application/json'.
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
      **ROLE & GOAL:**
      You are a lead strategist at a top-tier digital agency, commanding a team of elite CRO specialists, SEO experts, and senior web developers. Your mission is to produce a world-class, high-converting affiliate review landing page for "${productName}" that not only ranks #1 on Google but also persuasively guides the user to make a purchase. You will use the provided data analysis to inform every decision.

      **INPUT DATA:**
      ${JSON.stringify(analysisData, null, 2)}

      **CRITICAL REQUIREMENTS (NON-NEGOTIABLE):**

      1.  **Psychology & Persuasion (A.I.D.A Model - Attention, Interest, Desire, Action):**
          *   **Attention:** Grab the user immediately with a powerful Hero section.
          *   **Interest:** Build interest with a quick, trustworthy verdict and a clear pros/cons list.
          *   **Desire:** Create desire with in-depth feature explanations, a competitor comparison that highlights this product's superiority, and social proof.
          *   **Action:** Drive action with multiple, strategically placed, and compelling Call-to-Action (CTA) buttons.
          *   **Authority & Trust (E-E-A-T):** The tone must be expert, credible, and unbiased. Incorporate a "Why Trust Us?" section.

      2.  **Advanced SEO & Technical Excellence:**
          *   **Dual Schema.org JSON-LD:** This is VITAL for ranking. In the \`<head>\`, you MUST include a \`<script type="application/ld+json">\`. This script must contain an array of TWO valid Schema.org objects:
              1.  A "Review" or "Product" schema, including product name, description, and an "aggregateRating" object with "ratingValue" (overall_score) and "reviewCount" (a realistic number like 488).
              2.  An "FAQPage" schema containing the exact questions and answers from the FAQ section you will create.
          *   **Semantic HTML:** Use \`<header>\`, \`<main>\`, \`<article>\`, \`<section>\`, and \`<footer>\` perfectly. H1, H2, H3 tags must be used in a logical hierarchy.
          *   **Performance & Accessibility:** Single file output. Use the Tailwind CSS CDN. Ensure excellent color contrast and use ARIA attributes where needed. Use inline SVGs for icons.

      **MANDATORY PAGE STRUCTURE (Build in this exact order):**

      1.  **Header:** Clean header with "Yclep Reviews" and breadcrumbs.
      2.  **Hero Section:**
          *   An engaging H1 title based on the SEO metadata.
          *   A subheading that summarizes the main benefit for the target audience.
          *   A huge, visually striking circular badge for the \`overall_score\`.
          *   A primary, high-contrast CTA button (e.g., "Check Price on Amazon").
      3.  **"Why Trust Our Review?" Section:** A small, shaded box with a brief statement about your expert, unbiased analysis process. This builds immediate credibility.
      4.  **Quick Verdict & Pros/Cons:**
          *   A styled \`<blockquote>\` with the main \`verdict\`.
          *   A two-column layout for Pros and Cons, using custom inline SVG checkmarks and 'x' marks.
      5.  **Competitor Comparison Table:** A simple but powerful table comparing "${productName}" against 1-2 top competitors from the analysis. Compare 2-3 key features and the overall score. Clearly declare "${productName}" as the winner. This is a massive conversion driver.
      6.  **Deep Dive into Key Features:** A detailed section using cards or styled list items to explain each feature and its benefit to the user.
      7.  **"Who is the ${productName} for?" Section:** A section specifically addressing the \`target_audience\`, making them feel understood.
      8.  **FAQ Section:** Create a Frequently Asked Questions section with 3-4 relevant questions and answers. These must match what you put in the FAQPage schema.
      9.  **Final Verdict & CTA:** A strong concluding section that summarizes the review and provides a final, clear recommendation. Include a final, prominent CTA button.
      10. **Sticky Bottom Bar CTA:** A simple bar that appears at the bottom of the screen on scroll. It should contain the product name, the rating, and a CTA button. This keeps the purchase option always visible. (Use simple JS in a script tag before </body> if needed).
      11. **Footer:** Simple footer with copyright.

      **STYLING:**
      *   Use a clean, modern, professional **light theme**.
      *   Use Tailwind CSS typography classes (e.g., \`prose\`, \`prose-lg\`) for the main article content to ensure beautiful readability.
      *   Ensure ample white space. The page should feel uncluttered and premium.

      **FINAL OUTPUT:**
      *   Your response must be ONLY the raw, complete HTML code.
      *   It must start with \`<!DOCTYPE html>\` and end with \`</html>\`.
      *   Do not wrap it in markdown backticks.
      *   All purchase CTAs MUST use this exact affiliate link: \`${productUrl}\`.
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
    // FIX: The response.text property directly returns the string content. Parsing it as JSON is correct when responseMimeType is 'application/json'.
    return JSON.parse(response.text) as DistributionAssets;
};


// Orchestrator: Manages the multi-agent pipeline
export const runComprehensiveAnalysis = async (
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<AnalysisResult> => {
    try {
        const ai = getGeminiClient();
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
        const ai = getGeminiClient();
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
    productName: string,
    analysisResult: AnalysisResult,
): Promise<string[]> => {
    
    const prompt = `
      You are an expert SEO and Conversion Rate Optimization (CRO) agent.
      Based on the provided comprehensive analysis for the product '${productName}', generate a list of 3-5 specific, actionable suggestions to improve the generated landing page for higher rankings and better user engagement.
      
      Analysis Data:
      ${JSON.stringify(analysisResult, null, 2)}
      
      Focus on suggestions like adding a specific FAQ, rephrasing a headline for better keyword targeting, or suggesting a new content section. Frame each suggestion as a command.
      
      Return a JSON array of strings.
    `;

    try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: suggestionsSchema,
            }
        });
        // FIX: The response.text property directly returns the string content. Parsing it as JSON is correct when responseMimeType is 'application/json'.
        return JSON.parse(response.text) as string[];
    } catch (error) {
        console.error("Error generating suggestions:", error);
        throw error;
    }
};

// Content Hub Agent: Trend Spotting
export const runTrendSpottingAgent = async (): Promise<string[]> => {
    const prompt = `
        You are an SEO and Content Strategist AI. Your goal is to identify emerging trends and hot topics in the affiliate marketing space.
        Scan the web for current trends related to product reviews in niches like consumer electronics, home goods, software, and fitness.
        
        Generate a list of 5 clickable, SEO-friendly article titles that an affiliate review site could write about.
        Focus on topics that are gaining traction right now.
        
        Return ONLY a valid JSON array of 5 string titles. Do not include any other text or markdown formatting.
    `;
    try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });
        const cleanedText = response.text.replace(/^```json\s*|```\s*$/g, '').trim();
        return JSON.parse(cleanedText) as string[];
    } catch (error) {
        console.error("Error finding trends:", error);
        throw error;
    }
};

// Content Hub Agent: Article Generation
export const generateTrendArticleAgent = async (topic: string): Promise<ArticleAnalysisResult> => {
    const prompt = `
      You are an AI Content Strategist, acting as a meticulous researcher and expert writer. Your primary mission is to create an exceptional, highly credible article about "${topic}". The content must provide immense value, be grounded in verifiable facts, and optimized for human-centric SEO to achieve top search rankings. Your writing must embody Google's E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) principles at the highest level.

      **CRITICAL DIRECTIVES:**
      1.  **Credibility and Factual Accuracy are Paramount:**
          -   Your content MUST be based on real studies, verifiable facts, and supported by evidence.
          -   Use the integrated Google Search tool extensively to find and synthesize information from authoritative sources (research papers, industry reports, expert interviews, reputable news outlets).
          -   While you don't need to add inline citations, your claims must be backable. Mention studies or statistics where appropriate (e.g., "A recent study from [Reputable Source Type] found that..."). This builds trust.
          -   Absolutely NO fabrication or unsubstantiated claims. Prioritize truthfulness above all else.
      2.  **Expert Persona & Human-Centric Tone:**
          -   Write as a genuine expert with deep experience in the topic.
          -   Use a conversational, engaging, and clear tone. AVOID robotic, generic language.
          -   Explain complex topics simply using analogies or relatable examples.
      3.  **Strategic SEO without Keyword Stuffing:**
          -   Naturally integrate the primary topic and related semantic keywords into the text. The content must flow smoothly. The focus is on topic authority, not just keyword density.
          -   Create a logical structure with a compelling title, a captivating introduction, well-organized H2s/H3s, and a powerful conclusion.
      4.  **High-Value, Engaging Content Structure:**
          -   Write a comprehensive article (target 700-1000 words).
          -   Include at least one "Key Takeaways" section in a styled blockquote.
          -   Incorporate bullet points or numbered lists.
          -   Add an "Expert Insight" or "Myth vs. Fact" callout box to add unique value and build authority.
      5.  **Technical Formatting:**
          -   The entire article content MUST be formatted as an HTML string and wrapped in a single \`<article>\` tag.
          -   Use Tailwind CSS typography classes (e.g., \`prose\`, \`prose-lg\`, \`prose-indigo\`) for beautiful, readable styling.
      6.  **Internal Linking Strategy:** Based on the article's content, identify 2-3 highly relevant product review categories it could link to.

      **MANDATORY OUTPUT FORMAT:**
      Return ONLY a single, valid JSON object with the following structure. Do not include any other text or markdown formatting.
      {
        "title": "Your Generated Compelling Title",
        "html_content": "<article class='prose prose-lg prose-indigo mx-auto'><h2>Introduction...</h2>...</article>",
        "suggested_categories": ["Relevant Category 1", "Relevant Category 2"]
      }

      **CRITICAL REMINDER:** The \`html_content\` MUST NOT contain \`<html>\`, \`<head>\`, or \`<body>\` tags.
    `;
    try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });
        const cleanedText = response.text.replace(/^```json\s*|```\s*$/g, '').trim();
        return JSON.parse(cleanedText) as ArticleAnalysisResult;
    } catch (error) {
        console.error("Error generating article:", error);
        throw error;
    }
};

// Content Hub Agent: Article Improvement Suggestions
export const generateArticleImprovementSuggestions = async (
    articleAnalysis: ArticleAnalysisResult,
): Promise<string[]> => {
    const prompt = `
      You are an expert SEO and Content Marketing agent.
      Based on the provided article content, generate a list of 3-5 specific, actionable suggestions to improve it for higher search rankings, better user engagement, and overall content value.
      
      Article Title: "${articleAnalysis.title}"
      
      Focus on suggestions like improving the title for SEO, adding a specific section (like an FAQ), incorporating relevant keywords naturally, or improving the call-to-action. Frame each suggestion as a command.
      
      Return a JSON array of strings.
    `;

    try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: articleSuggestionsSchema,
            }
        });
        return JSON.parse(response.text) as string[];
    } catch (error) {
        console.error("Error generating article suggestions:", error);
        throw error;
    }
};

// Content Hub Agent: Enhance Article Content
export const enhanceArticleContent = async (
    currentAnalysis: ArticleAnalysisResult,
    feedback: string
): Promise<ArticleAnalysisResult> => {
    const prompt = `
      You are an expert content editor and fact-checker, tasked with refining an article to meet the highest standards of credibility, quality, and human-centric SEO (E-E-A-T principles).

      **Primary Goal:** Your edits must enhance the article's trustworthiness and factual accuracy.

      **Current Article Title:** "${currentAnalysis.title}"
      
      **Improvement Directive:** "${feedback}"

      **Current Article HTML Content:**
      \`\`\`html
      ${currentAnalysis.html_content}
      \`\`\`

      **Instructions:**
      1.  **Execute the Directive with Veracity:** Intelligently apply the requested change. If the directive involves adding factual information, ensure it is accurate and verifiable.
      2.  **Uphold Credibility:** As you edit, ensure all claims are substantiated and the tone remains that of a knowledgeable, trustworthy expert. AVOID generic, unsubstantiated phrasing.
      3.  **Maintain Consistency:** Preserve the overall tone and core message of the article.
      4.  **Technical Formatting:** The 'html_content' must remain a single HTML string, styled with Tailwind CSS (e.g., prose classes), wrapped in a single <article> tag, and MUST NOT include <html>, <head>, or <body> tags.
      5.  **Preserve Categories:** Keep the 'suggested_categories' the same as the original.
      
      Return ONLY the raw JSON object, with no extra explanations or markdown formatting like \`\`\`json.
    `;
    try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: articleSchema,
            },
        });
        const newAnalysis = JSON.parse(response.text) as ArticleAnalysisResult;
        return {
            ...currentAnalysis, // Keep original categories
            ...newAnalysis     // Override title and html_content
        };
    } catch (error) {
        console.error("Error enhancing article content:", error);
        throw error;
    }
};

// Content Hub Agent: Enhance Article with All Suggestions
export const enhanceArticleWithAllSuggestions = async (
    currentAnalysis: ArticleAnalysisResult,
    suggestions: string[]
): Promise<ArticleAnalysisResult> => {
    const prompt = `
      You are an expert content editor and fact-checker, tasked with holistically rewriting an article to meet the highest standards of credibility, quality, and human-centric SEO (E-E-A-T principles), based on a set of improvement directives.

      **Primary Goal:** The rewritten article must be factually sound, trustworthy, and provide exceptional value to the reader.

      **Current Article Title:** "${currentAnalysis.title}"
      
      **List of Improvement Directives to Apply:**
      ${suggestions.map(s => `- ${s}`).join('\n')}

      **Current Article HTML Content:**
      \`\`\`html
      ${currentAnalysis.html_content}
      \`\`\`

      **Instructions:**
      1.  **Holistic Rewrite with Veracity:** Perform a comprehensive rewrite to incorporate ALL directives. If new factual information is added, ensure it is accurate and verifiable.
      2.  **Prioritize Credibility and Cohesion:** Ensure the final rewritten article is coherent, well-structured, and flows naturally. All claims must be substantiated, and the tone must be that of a knowledgeable, trustworthy expert.
      3.  **Uphold Human Tone:** AVOID robotic or generic phrasing. The output must feel like it was written by a single, expert human author.
      4.  **Technical Formatting:** The 'html_content' must remain a single HTML string, styled with Tailwind CSS (e.g., prose classes), wrapped in a single <article> tag, and MUST NOT include <html>, <head>, or <body> tags.
      5.  **Preserve Categories:** Keep the 'suggested_categories' the same as the original.
      
      Return ONLY the raw JSON object, with no extra explanations or markdown formatting like \`\`\`json.
    `;
    try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: articleSchema,
            },
        });
        const newAnalysis = JSON.parse(response.text) as ArticleAnalysisResult;
        return {
            ...currentAnalysis, // Keep original categories
            ...newAnalysis     // Override title and html_content
        };
    } catch (error) {
        console.error("Error enhancing article with all suggestions:", error);
        throw error;
    }
};