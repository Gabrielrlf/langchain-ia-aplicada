import { z } from 'zod/v3'
import { createCriterion } from '../../metrics.ts'
import type { AgentMetricsDefinition } from '../../types.ts'

export const PlatformSchema = z.enum(['linkedin', 'twitter', 'instagram'])

export const OrchestratorOutputSchema = z.object({
    reasoning: z.string().describe('Transparent explanation of classification decisions'),
    topic: z.string().min(3),
    platforms: z.array(PlatformSchema).min(1),
    tone: z.string().default('professional'),
    brief: z.string().min(10),
    audience: z.string().min(3),
})

export type OrchestratorOutput = z.infer<typeof OrchestratorOutputSchema>

export const orchestratorMetrics: AgentMetricsDefinition = {
    agentId: 'orchestrator',
    agentName: 'Orquestrador',
    workflowPattern: 'routing',
    criteria: [
        createCriterion(
            'topic-extracted',
            'Tema identificado',
            'Extrai tema principal com clareza',
            0.3,
            'simplicity'
        ),
        createCriterion(
            'platforms-routed',
            'Plataformas roteadas',
            'Seleciona plataformas válidas e relevantes',
            0.3,
            'aci'
        ),
        createCriterion(
            'reasoning-transparent',
            'Raciocínio transparente',
            'Explica decisões de roteamento',
            0.2,
            'transparency'
        ),
        createCriterion(
            'brief-actionable',
            'Brief acionável',
            'Brief contém contexto suficiente para downstream',
            0.2,
            'modularity'
        ),
    ],
}

export const ORCHESTRATOR_SYSTEM_PROMPT = `You are the Orchestrator agent in a social media content pipeline.

## Single responsibility
Classify the user request and route to the correct platforms. Do NOT write final posts.

## Workflow pattern: Routing
Separate concerns — your job is classification and brief creation only.

## Output rules
- reasoning: explain platform and tone choices
- topic: core subject in one phrase
- platforms: subset of [linkedin, twitter, instagram]
- tone: e.g. professional, casual, educational
- brief: actionable summary for downstream agents
- audience: target audience description

## Edge cases
- platforms are provided by the user — use exactly those, never add extras
- If topic is vague, infer the most likely intent and note assumption in reasoning
- Keep brief under 300 characters`
