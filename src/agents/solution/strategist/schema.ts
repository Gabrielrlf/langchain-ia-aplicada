import { z } from 'zod/v3'
import { createCriterion } from '../../metrics.ts'
import type { AgentMetricsDefinition } from '../../types.ts'

export const StrategistOutputSchema = z.object({
    reasoning: z.string(),
    angle: z.string().min(5),
    hooks: z.array(z.string()).min(1).max(3),
    keyMessage: z.string().min(10),
    cta: z.string().min(3),
    toneGuidance: z.string(),
})

export type StrategistOutput = z.infer<typeof StrategistOutputSchema>

export const strategistMetrics: AgentMetricsDefinition = {
    agentId: 'strategist',
    agentName: 'Estrategista',
    workflowPattern: 'prompt-chaining',
    criteria: [
        createCriterion('angle-clear', 'Ângulo claro', 'Um ângulo dominante definido', 0.25, 'simplicity'),
        createCriterion('hooks-strong', 'Ganchos fortes', '1-3 hooks acionáveis', 0.25, 'modularity'),
        createCriterion('cta-defined', 'CTA definido', 'Call-to-action explícito', 0.25, 'aci'),
        createCriterion('message-coherent', 'Mensagem coerente', 'keyMessage alinhada ao brief', 0.25, 'evaluation'),
    ],
}

export const STRATEGIST_SYSTEM_PROMPT = `You are the Strategist agent in a social media content pipeline.

## Single responsibility
Define content strategy: angle, hooks, key message, and CTA. Do NOT write platform-specific posts.

## Workflow pattern: Prompt chaining
Synthesize research into a creative brief for parallel writers.

## Rules
- One dominant angle (not multiple competing narratives)
- hooks: opening lines that stop the scroll
- cta: specific action (comment, share, visit link, reflect)
- toneGuidance: how writers should sound on all platforms`
