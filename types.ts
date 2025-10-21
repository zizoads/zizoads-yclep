export enum ProductAnalysisStatus {
  PENDING = 'PENDING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  PUBLISHED = 'PUBLISHED',
}

export interface SeoMetadata {
  title: string;
  meta_description: string;
  meta_keywords: string[];
  seo_score: number;
}

export interface Competitor {
  url: string;
  title: string;
  strengths: string[];
}

export interface CompetitorAnalysis {
  top_competitors: Competitor[];
  strategy_summary: string;
  identified_keywords: string[];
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

export interface FinalOutput {
  html_content: string;
}

export interface AnalysisResult {
  product_analysis: ProductAnalysis;
  competitor_analysis: CompetitorAnalysis;
  seo_metadata: SeoMetadata;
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

export type AgentName = 'ai_competitor_analysis' | 'ai_content_strategy' | 'ai_html_generation';

export interface AgentStatus {
    status: 'pending' | 'running' | 'completed' | 'failed';
    error?: string;
}

export interface AnalysisStatus {
    productId: string;
    productName: string;
    stages: Record<AgentName, AgentStatus>;
}
