import { GoogleGenAI, Type } from "@google/genai";
import type {
    AgentName,
    AnalysisResult,
    CompetitorAnalysis,
    DataQualityMetrics,
    ProductAnalysis,
    SeoMetadata,
} from '../types';

// Helper function to create a new Gemini client instance.
// This ensures the latest API key from the environment is used for each operation.
const getGeminiClient = () => {
    // The API key is sourced from process.env.API_KEY, which is managed by the aistudio environment.
    // A check in the component layer prevents this from being called without a key.
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        // This error will be caught by the component and shown to the user.
        throw new Error("Project Key is invalid. Please select a valid key to connect the AI service.");
    }
    return new GoogleGenAI({ apiKey });
};

// Define response schemas for structured JSON output from Gemini.

const analysisSchema = {
    type: Type.OBJECT,
    properties: {
        product_analysis: {
            type: Type.OBJECT,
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
            properties: {
                top_competitors: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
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

type ProgressCallback = (stage: AgentName, status: 'running' | 'completed' | 'failed', error?: string) => void;

// Agent 1: Data Harvesting
const runDataHarvestingAgent = async (
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<string> => {
    onProgress('ai_data_harvesting', 'running');
    const ai = getGeminiClient();
    const prompt = `
        You are an Intelligent Data Harvester agent. Your sole purpose is to find and consolidate information about a specific product.
        Analyze the product "${productName}" from the URL "${productUrl}".
        Use Google Search to find its key features, target audience, primary selling points, and any notable praise or criticism.
        Consolidate your findings into a detailed but unstructured data brief. This brief will be used by other agents for analysis. Focus on raw information extraction.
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
    dataBrief: string,
    onProgress: ProgressCallback
): Promise<DataQualityMetrics> => {
    onProgress('ai_quality_filtering', 'running');
    const ai = getGeminiClient();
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
    dataBrief: string,
    productName: string,
    onProgress: ProgressCallback
): Promise<Omit<AnalysisResult, 'data_quality_metrics' | 'final_output'>> => {
    onProgress('ai_semantic_analysis', 'running');
    const ai = getGeminiClient();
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
    return JSON.parse(response.text) as Omit<AnalysisResult, 'data_quality_metrics' | 'final_output'>;
};

// Agent 4: HTML Generation
const runHtmlGenerationAgent = async (
    analysisData: AnalysisResult,
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<string> => {
    onProgress('ai_html_generation', 'running');
    const ai = getGeminiClient();
    const prompt = `
      Generate a complete, modern, and visually appealing HTML landing page for a review of the product "${productName}".
      Use the following detailed analysis data to inform the content:
      ${JSON.stringify(analysisData, null, 2)}

      The HTML page MUST be a single, self-contained file.
      It MUST use Tailwind CSS via a CDN link (<script src="https://cdn.tailwindcss.com"></script>) for all styling.
      The design should be clean, professional, and trustworthy, with a dark theme (e.g., bg-gray-900 text-white).
      Include the following sections:
      - A compelling headline.
      - The overall score prominently displayed.
      - A summary of the verdict.
      - Sections for key features, pros, and cons.
      - A clear call-to-action (CTA) button that links to this URL: ${productUrl}. The button text should be "Check Price & Buy Now".
      - Do NOT include any placeholder text like "[Image of Product]". Be descriptive instead.
      - Make the page content rich and based on the provided analysis.
    `;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
    });
    onProgress('ai_html_generation', 'completed');
    return response.text;
};


// Orchestrator: Manages the multi-agent pipeline
export const runComprehensiveAnalysis = async (
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<AnalysisResult> => {
    try {
        const finalResult: Partial<AnalysisResult> = {};

        // Stage 1: Harvest raw data
        const harvestedDataBrief = await runDataHarvestingAgent(productName, productUrl, onProgress);
        
        // Stage 2: Filter and score the data quality
        finalResult.data_quality_metrics = await runQualityFilteringAgent(harvestedDataBrief, onProgress);

        // Stage 3: Perform deep analysis on the harvested data
        const analysisSubResult = await runSemanticAnalysisAgent(harvestedDataBrief, productName, onProgress);
        finalResult.product_analysis = analysisSubResult.product_analysis;
        finalResult.competitor_analysis = analysisSubResult.competitor_analysis;
        finalResult.seo_metadata = analysisSubResult.seo_metadata;
        
        // Stage 4: Generate the final HTML content based on the full analysis
        const htmlContent = await runHtmlGenerationAgent(finalResult as AnalysisResult, productName, productUrl, onProgress);
        finalResult.final_output = { html_content: htmlContent };

        return finalResult as AnalysisResult;

    } catch (error) {
        console.error("Gemini service error:", error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        // Fail all stages that might have been running or pending
        onProgress('ai_data_harvesting', 'failed', errorMessage);
        onProgress('ai_quality_filtering', 'failed', errorMessage);
        onProgress('ai_semantic_analysis', 'failed', errorMessage);
        onProgress('ai_html_generation', 'failed', errorMessage);
        throw error;
    }
};


export const enhanceHtmlContent = async (
    productName: string,
    analysisResult: AnalysisResult,
    currentHtml: string,
    feedback: string
): Promise<string> => {
    const ai = getGeminiClient();
    
    const prompt = `
      You are an expert web developer. Your task is to update an existing HTML landing page based on user feedback.
      Product Name: ${productName}
      Original Analysis Data: ${JSON.stringify(analysisResult, null, 2)}
      
      User Feedback for changes: "${feedback}"

      Current HTML code:
      \`\`\`html
      ${currentHtml}
      \`\`\`

      Please apply the requested changes from the feedback to the HTML code.
      - Maintain the overall structure and content based on the original analysis.
      - Ensure the output is a single, complete, self-contained HTML file.
      - Continue using Tailwind CSS from the CDN for styling.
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