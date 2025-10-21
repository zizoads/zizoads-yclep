import type { AgentName } from './types';

export const ANALYSIS_STAGES: { agent: AgentName; title: string }[] = [
    { agent: 'ai_data_harvesting', title: 'Intelligent Data Harvesting' },
    { agent: 'ai_quality_filtering', title: 'Content Quality Filtering' },
    { agent: 'ai_semantic_analysis', title: 'Deep Semantic & SEO Analysis' },
    { agent: 'ai_html_generation', title: 'Generating Humanized HTML' },
    { agent: 'ai_distribution_content_generation', title: 'Smart Publisher & Distributor'},
];