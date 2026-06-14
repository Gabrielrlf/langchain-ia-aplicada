import type { ContentPipelineState } from '../../../graph/content-pipeline/state.ts'
import { runAgent } from '../../baseAgent.ts'
import { agentContext, mergeAgentResult } from '../../helpers.ts'
import { reviewerMetrics, ReviewerOutputSchema, REVIEWER_SYSTEM_PROMPT } from './schema.ts'

export async function reviewerNode(
    state: ContentPipelineState
): Promise<Partial<ContentPipelineState>> {
    const posts: Record<string, unknown> = {}
    if (state.linkedin) posts.linkedin = state.linkedin
    if (state.twitter) posts.twitter = state.twitter
    if (state.instagram) posts.instagram = state.instagram

    const result = await runAgent({
        agentId: 'reviewer',
        modelTier: 'capable',
        ...agentContext(state),
        systemPrompt: REVIEWER_SYSTEM_PROMPT,
        userPrompt: JSON.stringify({
            strategy: state.strategy,
            tone: state.tone,
            posts,
        }),
        outputSchema: ReviewerOutputSchema,
        metrics: reviewerMetrics,
        validators: {
            'score-assigned': (data) => ({
                passed: data.score >= 0 && data.score <= 1,
                score: 1,
            }),
            'feedback-actionable': (data) => ({
                passed: data.feedback.length >= 1 && data.feedback.length <= 3,
                score: 1,
            }),
            'brand-safe': (data) => ({
                passed: data.approved,
                score: data.approved ? 1 : 0.5,
            }),
            'decision-clear': (data) => ({
                passed: typeof data.approved === 'boolean',
                score: 1,
            }),
        },
        mockOutput: {
            reasoning: 'Posts align with strategy.',
            approved: true,
            score: 0.85,
            feedback: ['Content is clear and on-brand'],
        },
    })

    return mergeAgentResult(state, 'reviewer', result, {
        review: {
            approved: result.data.approved,
            score: result.data.score,
            feedback: result.data.feedback,
            revisions: result.data.revisions,
        },
    })
}
