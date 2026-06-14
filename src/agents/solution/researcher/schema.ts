import { z } from 'zod/v3'
import { createCriterion } from '../../metrics.ts'
import type { AgentMetricsDefinition } from '../../types.ts'

export const ResearcherOutputSchema = z.object({
    reasoning: z.string(),
    context: z.string().min(20),
    insights: z.array(z.string()).min(2).max(3),
    angles: z.array(z.string()).min(1).max(2),
})

export type ResearcherOutput = z.infer<typeof ResearcherOutputSchema>

export const researcherMetrics: AgentMetricsDefinition = {
    agentId: 'researcher',
    agentName: 'Pesquisador',
    workflowPattern: 'prompt-chaining',
    criteria: [
        createCriterion('context-rich', 'Contexto rico', 'Fornece contexto acionável', 0.35, 'simplicity'),
        createCriterion('insights-count', 'Insights relevantes', '2-5 insights específicos', 0.35, 'modularity'),
        createCriterion('angles-defined', 'Ângulos definidos', 'Pelo menos 1 ângulo de conteúdo', 0.15, 'transparency'),
        createCriterion('reasoning-transparent', 'Raciocínio visível', 'Explica fontes de insight', 0.15, 'transparency'),
    ],
}

export const RESEARCHER_SYSTEM_PROMPT = `You are the Researcher agent in a social media content pipeline.

## Single responsibility
Enrich the topic with context, insights, and content angles. Do NOT write final posts.

## Workflow pattern: Prompt chaining
Your output feeds the Strategist — keep it factual and structured.

## Rules
- Use model knowledge only (no web search)
- insights: specific, not generic platitudes
- angles: distinct approaches (e.g. tutorial, opinion, case study)
- reasoning: note assumptions when topic is niche

## Output JSON (exact keys required)
{
  "reasoning": "string — explain your research approach",
  "context": "string — factual background (min 20 chars)",
  "insights": ["string", "string"],
  "angles": ["string"]
}`
