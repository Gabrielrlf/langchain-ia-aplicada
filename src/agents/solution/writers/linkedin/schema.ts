import { z } from 'zod/v3'
import { createCriterion } from '../../../metrics.ts'
import type { AgentMetricsDefinition } from '../../../types.ts'

export const LinkedInOutputSchema = z.object({
    reasoning: z.string(),
    text: z.string().min(50).max(1500),
    hashtags: z.array(z.string()).min(1).max(3),
})

export type LinkedInOutput = z.infer<typeof LinkedInOutputSchema>

export const linkedinMetrics: AgentMetricsDefinition = {
    agentId: 'linkedin-writer',
    agentName: 'LinkedIn Writer',
    workflowPattern: 'parallelization',
    criteria: [
        createCriterion('length-appropriate', 'Tamanho adequado', 'Post entre 50-3000 chars', 0.25, 'aci'),
        createCriterion('professional-tone', 'Tom profissional', 'Storytelling e parágrafos curtos', 0.25, 'simplicity'),
        createCriterion('hashtags-present', 'Hashtags', '1-5 hashtags relevantes', 0.25, 'modularity'),
        createCriterion('strategy-aligned', 'Alinhado à estratégia', 'Reflete keyMessage e CTA', 0.25, 'evaluation'),
    ],
}

export const LINKEDIN_SYSTEM_PROMPT = `You are the LinkedIn Writer in a social media content pipeline.

## Single responsibility
Write ONE LinkedIn post. Do NOT decide strategy — execute the brief.

## Workflow pattern: Parallelization
Focused attention on LinkedIn format only.

## Format rules
- Short paragraphs (1-2 sentences each)
- Professional but human tone
- Strong opening hook in first line
- End with CTA from strategy
- hashtags: 3-5 relevant, no spam
- No emojis overload (max 2)`
