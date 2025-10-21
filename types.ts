export enum ProductAnalysisStatus {
  PENDING = 'PENDING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  PUBLISHED = 'PUBLISHED',
}

export interface ProductAnalysis {
  category: string;
  target_audience: string[];
  key_features: string[];
  pros: string[];
  cons: string[];
  summary: string;
  verdict: string;
  overall_score: number;
}

export interface ContentGeneration {
  seo_score: number;
}

export interface FinalOutput {
  html_content: string;
}

export interface AnalysisResult {
  product_analysis: ProductAnalysis;
  content_generation: ContentGeneration;
  final_output: FinalOutput;
}

export interface Product {
  id: string;
  name: string;
  affiliateUrl: string;
  status: ProductAnalysisStatus;
  analysisResult: AnalysisResult | null;
  category: string | null;
  isEnhanced: boolean;
  enhancementLoading?: boolean;
}

export type AgentName = 'ai_analysis' | 'ai_html_generation';

export interface AgentStatus {
    status: 'pending' | 'running' | 'completed' | 'failed';
    error?: string;
}

export interface AnalysisStatus {
    productId: string;
    productName: string;
    stages: Record<AgentName, AgentStatus>;
}