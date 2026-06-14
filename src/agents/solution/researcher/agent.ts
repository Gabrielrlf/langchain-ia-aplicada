import type { ContentPipelineState } from '../../../graph/content-pipeline/state.ts'
import { runAgent } from '../../baseAgent.ts'
import { agentContext, mergeAgentResult } from '../../helpers.ts'
import { researcherMetrics, ResearcherOutputSchema, RESEARCHER_SYSTEM_PROMPT } from './schema.ts'

export async function researcherNode(
    state: ContentPipelineState
): Promise<Partial<ContentPipelineState>> {
    const result = await runAgent({
        agentId: 'researcher',
        modelTier: 'efficient',
        ...agentContext(state),
        systemPrompt: RESEARCHER_SYSTEM_PROMPT,
        userPrompt: `Topic: ${state.topic}\nBrief: ${state.brief}\nAudience: ${state.audience}`,
        outputSchema: ResearcherOutputSchema,
        metrics: researcherMetrics,
        validators: {
            'context-rich': (data) => ({
                passed: data.context.length >= 20,
                score: Math.min(data.context.length / 150, 1),
            }),
            'insights-count': (data) => ({
                passed: data.insights.length >= 2 && data.insights.length <= 3,
                score: data.insights.length >= 2 ? 1 : 0,
            }),
            'angles-defined': (data) => ({
                passed: data.angles.length >= 1,
                score: Math.min(data.angles.length / 2, 1),
            }),
            'reasoning-transparent': (data) => ({
                passed: data.reasoning.length >= 15,
                score: Math.min(data.reasoning.length / 80, 1),
            }),
        },
        mockOutput: {
            reasoning: 'Synthesized context from topic and brief.',
            context: `Content about "${state.topic}" for ${state.audience}.`,
            insights: [
                `Why ${state.topic} matters now`,
                'Include a concrete example',
            ],
            angles: ['Educational how-to'],
        },
    })

    return mergeAgentResult(state, 'researcher', result, {
        research: {
            context: result.data.context,
            insights: result.data.insights,
            angles: result.data.angles,
        },
    })
}
