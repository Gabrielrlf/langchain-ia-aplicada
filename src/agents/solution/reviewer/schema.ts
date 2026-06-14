import { z } from 'zod/v3'
import { createCriterion } from '../../metrics.ts'
import type { AgentMetricsDefinition } from '../../types.ts'

export const ReviewerOutputSchema = z.object({
    reasoning: z.string(),
    approved: z.boolean(),
    score: z.number().min(0).max(1),
    feedback: z.array(z.string()).min(1).max(3),
    revisions: z.array(z.string()).optional(),
})

export type ReviewerOutput = z.infer<typeof ReviewerOutputSchema>

export const reviewerMetrics: AgentMetricsDefinition = {
    agentId: 'reviewer',
    agentName: 'Revisor (Brand Guardian)',
    workflowPattern: 'evaluator-optimizer',
    criteria: [
        createCriterion('score-assigned', 'Score atribuído', 'Score 0-1 com critério claro', 0.25, 'evaluation'),
        createCriterion('feedback-actionable', 'Feedback acionável', 'Feedback específico, não genérico', 0.25, 'transparency'),
        createCriterion('brand-safe', 'Brand safe', 'Sem claims arriscados ou tom inadequado', 0.25, 'simplicity'),
        createCriterion('decision-clear', 'Decisão clara', 'approved true/false com justificativa', 0.25, 'aci'),
    ],
}

export const REVIEWER_SYSTEM_PROMPT = `You are the Reviewer (Brand Guardian) in a social media content pipeline.

## Single responsibility
Evaluate all platform posts for quality, tone, and brand safety. Do NOT rewrite posts.

## Workflow pattern: Evaluator-optimizer
Provide measurable feedback; writers can refine in future iterations.

## Evaluation criteria (score 0-1)
- Clarity and readability (0.25)
- Tone alignment with strategy (0.25)
- CTA presence and strength (0.25)
- Brand safety — no unsubstantiated claims (0.25)

## Rules
- approved: true if score >= 0.7
- feedback: specific issues per platform
- revisions: optional suggestions if not approved
- reasoning: transparent scoring breakdown`
