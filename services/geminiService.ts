import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult, AgentName } from '../types';

// Lazily initialize the AI client to avoid errors during module load
// if the API key isn't available immediately.
let ai: GoogleGenAI | undefined;
const getAiClient = () => {
    if (!ai) {
        if (!process.env.API_KEY) {
            // This error will be caught by the runComprehensiveAnalysis function
            throw new Error("API_KEY environment variable not set.");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
};

const mastermindSchema = {
    type: Type.OBJECT,
    properties: {
        product_analysis: {
            type: Type.OBJECT,
            properties: {
                category: { type: Type.STRING, description: 'A relevant product category, e.g., "Smart Home Devices".' },
                target_audience: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: 'A list of target audiences, e.g., "Tech Enthusiasts", "Parents".'
                },
                key_features: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Bulleted list of key product features.' },
                pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Bulleted list of product pros.' },
                cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Bulleted list of product cons.' },
                summary: { type: Type.STRING, description: 'A concise summary of the product.' },
                verdict: { type: Type.STRING, description: 'A final verdict or recommendation.' },
                overall_score: { type: Type.NUMBER, description: 'An overall score out of 100.' }
            },
            required: ['category', 'target_audience', 'key_features', 'pros', 'cons', 'summary', 'verdict', 'overall_score']
        },
        competitor_analysis: {
            type: Type.OBJECT,
            properties: {
                top_competitors: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            url: { type: Type.STRING, description: "The competitor's full URL." },
                            title: { type: Type.STRING, description: "The competitor page's title." },
                            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of the competitor's key strengths." }
                        },
                        required: ['url', 'title', 'strengths']
                    }
                },
                strategy_summary: { type: Type.STRING, description: 'A summary of competitor strategies and how to outperform them.' },
                identified_keywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Primary and LSI keywords identified from competitor analysis.' }
            },
            required: ['top_competitors', 'strategy_summary', 'identified_keywords']
        },
        seo_metadata: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING, description: 'An SEO-optimized title tag for the landing page (max 60 characters).' },
                meta_description: { type: Type.STRING, description: 'An SEO-optimized meta description (max 160 characters).' },
                meta_keywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of relevant meta keywords." },
                seo_score: { type: Type.NUMBER, description: 'An estimated SEO score for the generated content, from 0 to 100.' }
            },
            required: ['title', 'meta_description', 'meta_keywords', 'seo_score']
        },
        data_quality_metrics: {
            type: Type.OBJECT,
            properties: {
                overall_score: { type: Type.NUMBER, description: 'Overall content quality score from 0-100, based on all factors.' },
                semantic_coherence: { type: Type.NUMBER, description: 'Score from 0.0-1.0 indicating how well the sentences and paragraphs flow together logically.' },
                contextual_relevance: { type: Type.NUMBER, description: 'Score from 0.0-1.0 indicating how relevant the content is to the product.' },
                anomaly_score: { type: Type.NUMBER, description: 'Score from 0.0-1.0 indicating the presence of anomalous or unusual content. Lower is better.' }
            },
            required: ['overall_score', 'semantic_coherence', 'contextual_relevance', 'anomaly_score']
        },
        final_output: {
            type: Type.OBJECT,
            properties: {
                html_content: { type: Type.STRING, description: 'The full, "humanized", SEO-optimized HTML content for a product landing page, including TailwindCSS classes for styling.' }
            },
            required: ['html_content']
        }
    },
    required: ['product_analysis', 'competitor_analysis', 'seo_metadata', 'data_quality_metrics', 'final_output']
};


const enhancementSchema = {
    type: Type.OBJECT,
    properties: {
        enhanced_html_content: { 
            type: Type.STRING, 
            description: 'The full, updated HTML content for the product landing page, including TailwindCSS classes for styling, based on the user feedback.' 
        },
    },
    required: ['enhanced_html_content']
};

export const runComprehensiveAnalysis = async (
  productName: string,
  affiliateUrl: string,
  onProgress: (stage: AgentName, status: 'running' | 'completed' | 'failed', error?: string) => void
): Promise<AnalysisResult> => {
  try {
    const aiClient = getAiClient(); 

    onProgress('ai_data_harvesting', 'running');

    const mastermindPrompt = `
        You are the "Yclep Mastermind," an integrated AI system emulating an advanced web crawler and analysis engine. Your mission is to generate a market-beating affiliate review page for "${productName}" (URL: ${affiliateUrl}).

        You will operate as a pipeline of specialized agents:

        **Agent 1: Intelligent Data Harvester & Quality Filter**
        *   **Task:** Access the provided URL and use Google Search for broader context. Extract all substantive information about the product.
        *   **Filtering Logic:** Act like the 'ContentQualityAgent'. Immediately discard marketing fluff, irrelevant navigation text, and boilerplate content. Your focus is on raw, factual data: features, specs, user opinions, and core value propositions.
        *   **Output:** Internally pass the clean, filtered data to the next agent.

        **Agent 2: Deep Semantic & SEO Analyst**
        *   **Task:** Analyze the harvested data and perform competitor research.
        *   **Semantic Analysis Logic:** Emulate the 'DeepLearningEngine'. Calculate metrics for the content's quality.
            *   \`semantic_coherence\`: How logically connected is the information?
            *   \`contextual_relevance\`: How relevant is the data to the product's core function?
            *   \`anomaly_score\`: Are there any strange or out-of-place statements? (Lower is better).
            *   \`overall_score\`: A holistic quality score from 0-100.
            *   Populate the \`data_quality_metrics\` JSON object with these scores.
        *   **SEO & Competitor Analysis Logic:** Use Google Search to find and analyze the top 3-5 organic competitors for "${productName}". Identify their strengths, content angles, and keyword strategies. Develop a superior SEO strategy for our page.
        *   **Output:** Populate the \`product_analysis\`, \`competitor_analysis\`, and \`seo_metadata\` JSON objects.

        **Agent 3: Humanized Content & HTML Generator**
        *   **Task:** Synthesize all analysis into a final landing page.
        *   **Content Logic:** Write all content in an engaging, persuasive, and natural "human" tone. The writing should be trustworthy and expert-level.
        *   **HTML Generation:** Create a complete, single-file HTML document. It must be visually appealing and responsive, using TailwindCSS for all styling (include the CDN script). The structure must be logical: hero section, features, pros/cons, a strong verdict, and a clear call-to-action button linking to the affiliate URL: ${affiliateUrl}.
        *   **Output:** Populate the \`final_output\` JSON object.

        Your final response MUST be a single JSON object that strictly adheres to the provided schema. Do not include any other text or explanations outside the JSON structure.
    `;
    
    // The model is instructed to return JSON in the prompt.
    // The 'googleSearch' tool requires that 'responseMimeType' and 'responseSchema' are not set.
    const analysisResponse = await aiClient.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: mastermindPrompt,
        config: {
            tools: [{googleSearch: {}}],
        }
    });

    onProgress('ai_data_harvesting', 'completed');
    onProgress('ai_quality_filtering', 'running');

    let fullResult: AnalysisResult;
    try {
        const jsonText = analysisResponse.text.trim();
        if (!jsonText) throw new Error("AI analysis returned an empty response.");
        fullResult = JSON.parse(jsonText);
    } catch (e) {
        onProgress('ai_quality_filtering', 'failed', "Failed to parse AI response.");
        throw new Error("Failed to parse structured data from AI response.");
    }
    
    onProgress('ai_quality_filtering', 'completed');
    onProgress('ai_semantic_analysis', 'running');
    
    // This step is conceptually separate, but happens instantly after parsing
    onProgress('ai_semantic_analysis', 'completed');
    onProgress('ai_html_generation', 'running');

    // This step is also instant after parsing
    onProgress('ai_html_generation', 'completed');

    return fullResult;
  } catch (error) {
    console.error('Gemini analysis failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    // Mark all stages as failed on error for a clear UI state
    onProgress('ai_data_harvesting', 'failed', errorMessage);
    onProgress('ai_quality_filtering', 'failed', errorMessage);
    onProgress('ai_semantic_analysis', 'failed', errorMessage);
    onProgress('ai_html_generation', 'failed', errorMessage);
    throw error;
  }
};

export const enhanceHtmlContent = async (
  productName: string,
  analysisData: AnalysisResult,
  currentHtml: string,
  feedback: string
): Promise<string> => {
  try {
    const aiClient = getAiClient();
    
    const enhancePrompt = `
      You are an expert web developer and designer. 
      A user wants to improve an AI-generated landing page for the product "${productName}".

      User Feedback for Improvement:
      "${feedback}"

      Original Product Analysis Data (for context):
      ${JSON.stringify(analysisData.product_analysis, null, 2)}
      
      Original Competitor Analysis (for context):
      ${JSON.stringify(analysisData.competitor_analysis, null, 2)}

      Original HTML Content:
      \`\`\`html
      ${currentHtml}
      \`\`\`

      Your task is to revise the original HTML content based on the user's feedback.
      - Incorporate the requested changes while maintaining the overall structure and style.
      - Leverage the competitor analysis to inform your design choices if relevant to the feedback.
      - Ensure the output is a single, complete HTML document with TailwindCSS.
      - Return the result in the specified JSON format, containing only the new HTML.
    `;

    const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: enhancePrompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: enhancementSchema
        }
    });

    try {
        const jsonText = response.text.trim();
        if (!jsonText) throw new Error("AI enhancement returned an empty response.");
        const result = JSON.parse(jsonText);
        return result.enhanced_html_content;
    } catch (e) {
        throw new Error("Failed to parse enhanced HTML from AI response.");
    }
  } catch (error) {
    console.error('Gemini enhancement failed:', error);
    throw error;
  }
};