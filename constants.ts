import type { AgentName } from './types';

export const ANALYSIS_STAGES: { agent: AgentName; title: string }[] = [
    { agent: 'ai_competitor_analysis', title: 'Competitor SERP Analysis' },
    { agent: 'ai_content_strategy', title: 'Content & SEO Strategy' },
    { agent: 'ai_html_generation', title: 'HTML Landing Page Generation' },
];
