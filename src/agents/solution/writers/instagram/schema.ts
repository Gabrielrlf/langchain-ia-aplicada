import { z } from 'zod/v3'
import { createCriterion } from '../../../metrics.ts'
import type { AgentMetricsDefinition } from '../../../types.ts'

export const InstagramOutputSchema = z.object({
    reasoning: z.string(),
    caption: z.string().min(30).max(800),
    slides: z.array(z.string()).min(1).max(4),
    hashtags: z.array(z.string()).min(3).max(8),
})

export type InstagramOutput = z.infer<typeof InstagramOutputSchema>

export const instagramMetrics: AgentMetricsDefinition = {
    agentId: 'instagram-writer',
    agentName: 'Instagram Writer',
    workflowPattern: 'parallelization',
    criteria: [
        createCriterion('caption-length', 'Legenda adequada', '30-2200 caracteres', 0.25, 'aci'),
        createCriterion('slides-defined', 'Slides definidos', '1-10 slides de carrossel', 0.25, 'modularity'),
        createCriterion('hashtags-mix', 'Mix de hashtags', '5-15 hashtags (broad + niche)', 0.25, 'simplicity'),
        createCriterion('visual-guidance', 'Orientação visual', 'Slides descrevem conteúdo visual', 0.25, 'transparency'),
    ],
}

export const INSTAGRAM_SYSTEM_PROMPT = `You are the Instagram Writer in a social media content pipeline.

## Single responsibility
Write caption + carousel slide descriptions. Execute strategy only.

## Workflow pattern: Parallelization

## Format rules
- caption: conversational, emoji-friendly, line breaks for readability
- slides: text overlay suggestions for carousel (short, scannable)
- hashtags: mix of broad (100k+) and niche (10k-100k)
- First line of caption = hook (visible before "more")`
