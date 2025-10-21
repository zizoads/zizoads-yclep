import type { AgentName } from './types';

export const ANALYSIS_STAGES: { agent: AgentName; title: string }[] = [
    { agent: 'ai_analysis', title: 'Structured Data Analysis' },
    { agent: 'ai_html_generation', title: 'HTML Landing Page Generation' },
];