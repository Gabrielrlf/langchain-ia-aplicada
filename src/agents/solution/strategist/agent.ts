import type { ContentPipelineState } from '../../../graph/content-pipeline/state.ts'
import { runAgent } from '../../baseAgent.ts'
import { agentContext, mergeAgentResult } from '../../helpers.ts'
import { strategistMetrics, StrategistOutputSchema, STRATEGIST_SYSTEM_PROMPT } from './schema.ts'

export async function strategistNode(
    state: ContentPipelineState
): Promise<Partial<ContentPipelineState>> {
    const research = state.research

    const result = await runAgent({
        agentId: 'strategist',
        modelTier: 'capable',
        ...agentContext(state),
        systemPrompt: STRATEGIST_SYSTEM_PROMPT,
        userPrompt: JSON.stringify({
            topic: state.topic,
            brief: state.brief,
            audience: state.audience,
            tone: state.tone,
            research,
        }),
        outputSchema: StrategistOutputSchema,
        metrics: strategistMetrics,
        validators: {
            'angle-clear': (data) => ({
                passed: data.angle.length >= 5,
                score: Math.min(data.angle.length / 40, 1),
            }),
            'hooks-strong': (data) => ({
                passed: data.hooks.length >= 1,
                score: Math.min(data.hooks.length / 2, 1),
            }),
            'cta-defined': (data) => ({
                passed: data.cta.length >= 3,
                score: data.cta.length >= 3 ? 1 : 0,
            }),
            'message-coherent': (data) => ({
                passed: data.keyMessage.length >= 10,
                score: Math.min(data.keyMessage.length / 100, 1),
            }),
        },
        mockOutput: {
            reasoning: 'Selected educational angle.',
            angle: research?.angles[0] ?? 'Educational thought leadership',
            hooks: research?.insights.slice(0, 2) ?? ['Did you know?'],
            keyMessage: `Master ${state.topic} with practical insights.`,
            cta: 'Share your experience in the comments',
            toneGuidance: state.tone ?? 'professional',
        },
    })

    return mergeAgentResult(state, 'strategist', result, {
        strategy: {
            angle: result.data.angle,
            hooks: result.data.hooks,
            keyMessage: result.data.keyMessage,
            cta: result.data.cta,
            toneGuidance: result.data.toneGuidance,
        },
    })
}
