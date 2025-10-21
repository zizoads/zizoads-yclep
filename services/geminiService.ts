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
        final_output: {
            type: Type.OBJECT,
            properties: {
                html_content: { type: Type.STRING, description: 'The full, "humanized", SEO-optimized HTML content for a product landing page, including TailwindCSS classes for styling.' }
            },
            required: ['html_content']
        }
    },
    required: ['product_analysis', 'competitor_analysis', 'seo_metadata', 'final_output']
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

    onProgress('ai_competitor_analysis', 'running');

    const mastermindPrompt = `
        You are the "Yclep Mastermind," an advanced AI specializing in affiliate marketing, SEO, and content strategy. Your task is to perform a comprehensive, multi-step analysis for the product "${productName}" and generate a complete, market-beating affiliate review page.

        **Product URL:** ${affiliateUrl}

        **Your Process:**

        1.  **Competitor SERP Analysis (Using Google Search Tool):**
            *   Identify the top 3-5 ranking organic competitors for the main keyword "${productName}".
            *   Analyze their pages to identify: their main selling points, content structure, common keywords, and overall strengths (e.g., "Good use of visuals", "Strong customer testimonials").
            *   Populate the \`competitor_analysis\` section of the JSON output with this data.

        2.  **Product & SEO Strategy:**
            *   Based on the product URL and your competitor research, perform a deep analysis of the product itself: its category, audience, features, pros, and cons.
            *   Synthesize a strategy summary describing how our new page can outperform the competition.
            *   Create compelling, SEO-optimized metadata (title, meta description, keywords) designed to achieve a high click-through rate on SERPs.
            *   Populate the \`product_analysis\` and \`seo_metadata\` sections.

        3.  **Humanized Content & HTML Generation:**
            *   Write all content in a natural, engaging, and persuasive "human" tone. Avoid jargon and robotic phrasing. Use storytelling and address the user's needs directly.
            *   Generate a complete, visually appealing, and SEO-optimized HTML landing page using this "humanized" content.
            *   The HTML must be a single, self-contained document using TailwindCSS for all styling (include the CDN script in the <head>).
            *   The page structure should be logical and user-friendly, including a hero section, feature breakdown, pros/cons, a strong verdict, and a clear call-to-action button linking to the affiliate URL: ${affiliateUrl}.
            *   Populate the \`final_output\` section.

        Strictly adhere to the provided JSON schema for your entire response.
    `;
    
    // FIX: `tools` must be inside the `config` object. `responseMimeType` and `responseSchema` are not allowed when using the `googleSearch` tool.
    const analysisResponse = await aiClient.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: mastermindPrompt,
        config: {
            tools: [{googleSearch: {}}],
        }
    });

    onProgress('ai_competitor_analysis', 'completed');
    onProgress('ai_content_strategy', 'running');

    let fullResult: AnalysisResult;
    try {
        const jsonText = analysisResponse.text.trim();
        if (!jsonText) throw new Error("AI analysis returned an empty response.");
        fullResult = JSON.parse(jsonText);
    } catch (e) {
        onProgress('ai_content_strategy', 'failed', "Failed to parse AI response.");
        throw new Error("Failed to parse structured data from AI response.");
    }
    
    onProgress('ai_content_strategy', 'completed');
    onProgress('ai_html_generation', 'running');
    // Simulate final step as parsing is instant
    onProgress('ai_html_generation', 'completed');

    return fullResult;
  } catch (error) {
    console.error('Gemini analysis failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    // This will mark the currently running or last pending stage as failed.
    onProgress('ai_competitor_analysis', 'failed', errorMessage);
    onProgress('ai_content_strategy', 'failed', errorMessage);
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