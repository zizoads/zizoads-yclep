


export enum ProductAnalysisStatus {
  PENDING = 'PENDING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  PUBLISHED = 'PUBLISHED',
}

export enum ArticleStatus {
  DRAFT = 'DRAFT',
  PUBLISHING = 'PUBLISHING',
  PUBLISHED = 'PUBLISHED',
  FAILED = 'FAILED',
}

export type AgentName = 'agent_data_scout' | 'agent_competitor_analyzer' | 'agent_seo_extractor' | 'agent_copywriter_agent' | 'agent_design_builder' | 'agent_performance_optimizer';

export interface AgentStatus {
  status: 'pending' | 'running' | 'completed' | 'failed';
  error?: string;
}

export interface AnalysisStatus {
  productName: string;
  stages: Record<AgentName, AgentStatus>;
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

export interface Competitor {
  url: string;
  title: string;
  strengths: string[];
}

export interface CompetitorAnalysis {
  top_competitors: Competitor[];
  strategy_summary: string;
  identified_keywords: string[];
  persuasion_techniques: string[];
  offer_details: string;
}

export interface SeoMetadata {
  title: string;
  meta_description: string;
  meta_keywords: string[];
  lsi_keywords: string[];
  schema_analysis: string;
  seo_score: number;
}

export interface DataQualityMetrics {
  overall_score: number;
  semantic_coherence: number;
  contextual_relevance: number;

  anomaly_score: number;
}

export interface FinalOutput {
  html_content: string;
}

export interface DistributionAssets {
    social_media: {
        twitter: string;
        facebook: string;
    };
    email: {
        subject: string;
        body: string;
    };
}

export interface AnalysisResult {
  product_analysis: ProductAnalysis;
  competitor_analysis: CompetitorAnalysis;
  seo_metadata: SeoMetadata;
  data_quality_metrics: DataQualityMetrics;
  final_output: FinalOutput;
  distribution_assets?: DistributionAssets;
}

export interface Product {
  id: string;
  name: string;
  url: string;
  status: ProductAnalysisStatus;
  analysisStatus?: AnalysisStatus;
  analysisResult?: AnalysisResult;
  category?: string; // Derived after analysis
  isEnhanced?: boolean;
  enhancementLoading?: boolean;
  enhancementSuggestions?: string[];
  suggestionsLoading?: boolean;
}

export interface ArticleAnalysisResult {
    title: string;
    html_content: string;
    suggested_categories: string[];
}

export interface Article {
    id: string;
    topic: string;
    status: ArticleStatus;
    analysisResult?: ArticleAnalysisResult;
    createdAt: number;
    enhancementSuggestions?: string[];
    suggestionsLoading?: boolean;
    enhancementLoading?: boolean;
}


export type SortOption = 'score' | 'name' | 'newest';
export type ConfirmedAction = 'PUBLISH' | 'UNPUBLISH';