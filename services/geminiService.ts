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


const analysisSchema = {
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
                key_features: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Bulleted list of key product features.'
                },
                pros: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Bulleted list of product pros.'
                },
                cons: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Bulleted list of product cons.'
                },
                summary: {
                    type: Type.STRING,
                    description: 'A concise summary of the product.'
                },
                verdict: {
                    type: Type.STRING,
                    description: 'A final verdict or recommendation.'
                },
                overall_score: {
                    type: Type.NUMBER,
                    description: 'An overall score out of 100.'
                }
            },
            required: ['category', 'target_audience', 'key_features', 'pros', 'cons', 'summary', 'verdict', 'overall_score']
        }
    }
};


const htmlGenerationSchema = {
    type: Type.OBJECT,
    properties: {
        content_generation: {
            type: Type.OBJECT,
            properties: {
                seo_score: { type: Type.NUMBER, description: 'An estimated SEO score for the generated HTML, from 0 to 100.' },
            },
            required: ['seo_score']
        },
        final_output: {
            type: Type.OBJECT,
            properties: {
                html_content: { type: Type.STRING, description: 'The full HTML content for a product landing page, including TailwindCSS classes for styling.' },
            },
            required: ['html_content']
        }
    }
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
  let structuredData: any;

  try {
    const aiClient = getAiClient(); // Get or create the client instance here

    // Stage 1: AI Analysis
    onProgress('ai_analysis', 'running');
    
    const analysisPrompt = `
        Analyze the product "${productName}". 
        Use the information from the URL: ${affiliateUrl} and your general knowledge.
        Provide a detailed analysis based on the provided JSON schema.
        Focus on creating a structured breakdown of the product's features, pros, cons, and target audience.
    `;
    
    const analysisResponse = await aiClient.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: analysisPrompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: analysisSchema
        }
    });

    try {
        const analysisJsonText = analysisResponse.text.trim();
        if (!analysisJsonText) throw new Error("AI analysis returned an empty response.");
        structuredData = JSON.parse(analysisJsonText);
    } catch (e) {
        throw new Error("Failed to parse structured data from AI response.");
    }
    
    onProgress('ai_analysis', 'completed');

    // Stage 2: AI HTML Generation
    onProgress('ai_html_generation', 'running');
    
    const htmlPrompt = `
        Based on the following product analysis JSON, generate a visually appealing and SEO-optimized HTML landing page.
        The HTML should use TailwindCSS for styling and be a complete, self-contained document including <!DOCTYPE html>, <html>, <head>, and <body> tags.
        The <head> must include a <script> tag to load TailwindCSS: <script src="https://cdn.tailwindcss.com"></script>.
        The page should be modern, clean, and engaging. Include sections for features, pros and cons, a final verdict, and a clear call-to-action button linking to this affiliate URL: ${affiliateUrl}.
        Return the result in the specified JSON format.
        
        Product Analysis Data:
        ${JSON.stringify(structuredData, null, 2)}
    `;

    const htmlResponse = await aiClient.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: htmlPrompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: htmlGenerationSchema
        }
    });

    let htmlResult: any;
    try {
        const htmlJsonText = htmlResponse.text.trim();
        if (!htmlJsonText) throw new Error("AI HTML generation returned an empty response.");
        htmlResult = JSON.parse(htmlJsonText);
    } catch(e) {
        throw new Error("Failed to parse HTML content from AI response.");
    }

    onProgress('ai_html_generation', 'completed');

    const finalResult: AnalysisResult = {
        product_analysis: structuredData.product_analysis,
        content_generation: htmlResult.content_generation,
        final_output: htmlResult.final_output,
    };

    return finalResult;
  } catch (error) {
    console.error('Gemini analysis failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    // Determine which stage failed. If structuredData is not available, it must be the first one.
    const failedStage = !structuredData ? 'ai_analysis' : 'ai_html_generation';
    onProgress(failedStage, 'failed', errorMessage);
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

      Original HTML Content:
      \`\`\`html
      ${currentHtml}
      \`\`\`

      Your task is to revise the original HTML content based on the user's feedback.
      - Incorporate the requested changes while maintaining the overall structure and style.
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