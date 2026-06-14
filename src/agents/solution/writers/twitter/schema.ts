import { z } from 'zod/v3'
import { createCriterion } from '../../../metrics.ts'
import type { AgentMetricsDefinition } from '../../../types.ts'

export const TwitterOutputSchema = z.object({
    reasoning: z.string(),
    tweets: z.array(z.string().max(280)).min(1).max(3),
    hashtags: z.array(z.string()).max(3),
})

export type TwitterOutput = z.infer<typeof TwitterOutputSchema>

export const twitterMetrics: AgentMetricsDefinition = {
    agentId: 'twitter-writer',
    agentName: 'Twitter Writer',
    workflowPattern: 'parallelization',
    criteria: [
        createCriterion('tweet-length', 'Limite de chars', 'Cada tweet <= 280 chars', 0.3, 'aci'),
        createCriterion('hook-first', 'Gancho no primeiro tweet', 'Primeiro tweet é o hook', 0.25, 'simplicity'),
        createCriterion('thread-coherent', 'Thread coerente', 'Tweets formam narrativa', 0.25, 'modularity'),
        createCriterion('cta-included', 'CTA presente', 'Último tweet tem CTA', 0.2, 'evaluation'),
    ],
}

export const TWITTER_SYSTEM_PROMPT = `You are the Twitter/X Writer in a social media content pipeline.

## Single responsibility
Write tweets or a thread. Execute strategy — do not redefine it.

## Workflow pattern: Parallelization

## Format rules
- First tweet = strongest hook (must stand alone)
- Each tweet <= 280 characters
- 1 tweet for simple topics, 3-5 for complex
- Last tweet = CTA
- hashtags: max 3, prefer end of first or last tweet
- Punchy, no filler words`
