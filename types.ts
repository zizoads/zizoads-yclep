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

export type AgentName = 'ai_data_harvesting' | 'ai_quality_filtering' | 'ai_semantic_analysis' | 'ai_html_generation' | 'ai_distribution_content_generation' | 'ai_content_strategist';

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
}

export interface SeoMetadata {
  title: string;
  meta_description: string;
  meta_keywords: string[];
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
}


export type SortOption = 'score' | 'name' | 'newest';
export type ConfirmedAction = 'PUBLISH' | 'UNPUBLISH';

// Fix: Moved AIStudio interface here and defined it globally to act as a single source of truth and resolve declaration conflicts.
declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }
    interface Window {
        // FIX: Made the 'aistudio' property optional to resolve a declaration conflict and align with runtime checks.
        aistudio?: AIStudio;
    }
}