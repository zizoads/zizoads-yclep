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
// This is now only called once from the UI after the API key is confirmed to be available.
export const getGeminiClient = () => {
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
): Promise<Omit<AnalysisResult, 'data_quality_metrics' | 'final_output'>> => {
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
    return JSON.parse(response.text) as Omit<AnalysisResult, 'data_quality_metrics' | 'final_output'>;
};

// Agent 4: HTML Generation
const runHtmlGenerationAgent = async (
    ai: GoogleGenAI,
    analysisData: AnalysisResult,
    productName: string,
    productUrl: string,
    onProgress: ProgressCallback
): Promise<string> => {
    onProgress('ai_html_generation', 'running');
    const prompt = `
      You are an expert web designer and copywriter specializing in high-converting affiliate marketing landing pages.
      Generate a complete, professional, and trustworthy HTML landing page for a review of the product "${productName}".
      Use the following detailed analysis data to craft the content and structure:
      ${JSON.stringify(analysisData, null, 2)}

      **Design & Style Guidelines (CRITICAL):**
      1.  **Theme:** Use a clean, modern, and professional **light theme**. The main background should be white (\`bg-white\`) or off-white (\`bg-gray-50\`).
      2.  **CSS:** The page MUST be a single, self-contained HTML file. Use Tailwind CSS via the CDN (\`<script src="https://cdn.tailwindcss.com"></script>\`) for all styling.
      3.  **Typography:** Use a highly readable, professional font stack like Inter. Ensure good contrast and font hierarchy (clear H1, H2, H3, etc.). The tone should be authoritative yet approachable and human.
      4.  **Color Palette:** Use a primary color for buttons and highlights (e.g., Indigo, hex #4f46e5). Use neutral grays for text and secondary elements.
      5.  **Icons:** Use inline SVG icons (like Heroicons) to improve visual appeal and break up text. For example, use checkmarks for pros and 'x' marks for cons.
      6.  **Responsiveness:** The layout must be fully responsive and look great on both mobile and desktop devices.
      7.  **Images:** Do NOT include placeholder images like \`[Image of Product]\`. Instead, create visually appealing descriptive sections or use abstract background patterns if necessary.

      **Content Structure (MANDATORY):**
      1.  **Header:** A simple header with the product name or review site name (Yclep Reviews).
      2.  **Hero Section:** A powerful, engaging headline. A subheading that summarizes the main benefit. Display the \`overall_score\` prominently in a visually appealing way (e.g., a large circle or badge). Include a primary Call-to-Action (CTA) button.
      3.  **Quick Verdict/Summary:** A short, scannable section with the main verdict from the analysis, highlighted in a styled box.
      4.  **Pros and Cons:** A visually distinct two-column layout. Use icons for each point.
      5.  **Key Features Deep Dive:** A detailed section that elaborates on the \`key_features\`. Use cards or a grid layout for this to make it easy to read.
      6.  **"Is the ${productName} Right for You?":** A section addressing the \`target_audience\`.
      7.  **Competitor Comparison:** Briefly mention how it stacks up against the competitors listed in the analysis. This builds trust.
      8.  **Final Verdict:** An in-depth conclusion that reiterates the main points and provides a final recommendation.
      9.  **Call to Action (CTA):** Include at least two CTA buttons on the page. All primary purchase CTAs MUST use this exact affiliate link in the href attribute: \`${productUrl}\`.

      Your final output must be ONLY the raw HTML code, starting with \`<!DOCTYPE html>\` and ending with \`</html>\`. Do not wrap it in markdown.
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
        const htmlContent = await runHtmlGenerationAgent(ai, finalResult as AnalysisResult, productName, productUrl, onProgress);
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

      Please apply the requested changes from the feedback to the HTML code.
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