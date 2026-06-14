import type { ContentPipelineState } from '../../../graph/content-pipeline/state.ts'
import { runAgent } from '../../baseAgent.ts'
import { agentContext, mergeAgentResult } from '../../helpers.ts'
import { orchestratorMetrics, OrchestratorOutputSchema, ORCHESTRATOR_SYSTEM_PROMPT } from './schema.ts'

export async function orchestratorNode(
    state: ContentPipelineState
): Promise<Partial<ContentPipelineState>> {
    const userInput = state.input

    const result = await runAgent({
        agentId: 'orchestrator',
        modelTier: 'capable',
        ...agentContext(state),
        systemPrompt: ORCHESTRATOR_SYSTEM_PROMPT,
        userPrompt: `User request: ${userInput}\nRequested platforms: ${state.platforms.join(', ')}`,
        outputSchema: OrchestratorOutputSchema,
        metrics: orchestratorMetrics,
        validators: {
            'topic-extracted': (data) => ({
                passed: data.topic.length >= 3,
                score: data.topic.length >= 3 ? 1 : 0,
            }),
            'platforms-routed': (data) => ({
                passed: data.platforms.length >= 1,
                score: 1,
            }),
            'reasoning-transparent': (data) => ({
                passed: data.reasoning.length >= 20,
                score: Math.min(data.reasoning.length / 100, 1),
            }),
            'brief-actionable': (data) => ({
                passed: data.brief.length >= 10,
                score: Math.min(data.brief.length / 80, 1),
            }),
        },
        mockOutput: {
            reasoning: `Identified topic. Platforms: ${state.platforms.join(', ')}.`,
            topic: userInput.slice(0, 80) || 'General content topic',
            platforms: state.platforms,
            tone: 'professional',
            brief: `Create engaging content about: ${userInput}`,
            audience: 'Tech professionals and developers',
        },
    })

    return mergeAgentResult(state, 'orchestrator', result, {
        topic: result.data.topic,
        platforms: state.platforms,
        tone: result.data.tone,
        brief: result.data.brief,
        audience: result.data.audience,
    })
}
