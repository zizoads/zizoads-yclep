import type { AgentName } from './types';

export const ANALYSIS_STAGES: { agent: AgentName; title: string }[] = [
    { agent: 'agent_data_scout', title: 'Data Scout: Market & SERP Analysis' },
    { agent: 'agent_competitor_analyzer', title: 'Competitor Analyzer: Strategy Deconstruction' },
    { agent: 'agent_seo_extractor', title: 'SEO Extractor: Keyword & Schema Mapping' },
    { agent: 'agent_copywriter_agent', title: 'Copywriter Agent: Persuasive Content Generation' },
    { agent: 'agent_design_builder', title: 'Design Builder: Intelligent Component Assembly' },
    { agent: 'agent_performance_optimizer', title: 'Performance Optimizer: Page Speed Tuning' },
];
