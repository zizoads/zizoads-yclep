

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
    enhancementSuggestions?: string[];
    suggestionsLoading?: boolean;
    enhancementLoading?: boolean;
}


export type SortOption = 'score' | 'name' | 'newest';
export type ConfirmedAction = 'PUBLISH' | 'UNPUBLISH';

// FIX: Added ModelQuota type to address a type conflict in the global AIStudio interface.
// FIX: Changed ModelQuota from `any` to `object` to resolve the type conflict. This makes the type concrete, which is necessary to match other declarations.
// FIX: Changed ModelQuota to an interface to create a distinct type, resolving a conflict where it was being interpreted as a generic 'object'.
export interface ModelQuota {}

// FIX: To resolve conflicting global declarations for `window.aistudio`,
// a single, comprehensive `AIStudio` interface is defined in the global scope.
// This ensures type consistency across the application.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
    // FIX: Changed return type to Promise<string> to align with other declarations and resolve type conflict.
    getHostUrl: () => Promise<string>;
    // FIX: Changed the return type of getModelQuota to `Promise<any>` to resolve a "Subsequent property declarations must have the same type" error.
    getModelQuota: (model: string) => Promise<any>;
  }

  interface Window {
    // FIX: Removed the `readonly` modifier to resolve "All declarations of 'aistudio' must have identical modifiers" error.
    aistudio: AIStudio;
  }
}