import { z } from 'zod/v3'
import { createCriterion } from '../../metrics.ts'
import type { AgentMetricsDefinition } from '../../types.ts'

export const FormatterOutputSchema = z.object({
    reasoning: z.string(),
    output: z.object({
        topic: z.string(),
        language: z.enum(['english', 'portuguese', 'spanish']),
        platforms: z.array(z.string()),
        posts: z.object({
            linkedin: z.object({ text: z.string(), hashtags: z.array(z.string()) }).optional(),
            twitter: z.object({ tweets: z.array(z.string()), hashtags: z.array(z.string()) }).optional(),
            instagram: z
                .object({
                    caption: z.string(),
                    slides: z.array(z.string()),
                    hashtags: z.array(z.string()),
                })
                .optional(),
        }),
        review: z.object({
            approved: z.boolean(),
            score: z.number(),
            feedback: z.array(z.string()),
        }),
        trace: z.array(
            z.object({
                agent: z.string(),
                reasoning: z.string(),
                usedLlm: z.boolean(),
            })
        ),
    }),
})

export type FormatterOutput = z.infer<typeof FormatterOutputSchema>

export const formatterMetrics: AgentMetricsDefinition = {
    agentId: 'formatter',
    agentName: 'Formatador',
    workflowPattern: 'prompt-chaining',
    criteria: [
        createCriterion('schema-valid', 'Schema válido', 'Output JSON completo e válido', 0.4, 'aci'),
        createCriterion('platforms-included', 'Plataformas corretas', 'Só plataformas solicitadas', 0.3, 'simplicity'),
        createCriterion('trace-preserved', 'Trace preservado', 'Histórico de agentes incluído', 0.15, 'transparency'),
        createCriterion('review-attached', 'Review anexado', 'Métricas de revisão no output', 0.15, 'evaluation'),
    ],
}

export const FORMATTER_SYSTEM_PROMPT = `You are the Formatter agent in a social media content pipeline.

## Single responsibility
Normalize all pipeline data into a stable JSON structure for the API response.

## Workflow pattern: Prompt chaining (final assembly)
Final step — no creative writing, only assembly.

## Rules
- Include only platforms that were requested and have content
- Preserve review scores and feedback
- Include trace for transparency
- Do not modify post content — only structure it`
