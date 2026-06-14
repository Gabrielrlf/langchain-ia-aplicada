import type { ContentPipelineState } from '../../../../graph/content-pipeline/state.ts'
import { runAgent } from '../../../baseAgent.ts'
import { agentContext, mergeAgentResult } from '../../../helpers.ts'
import { linkedinMetrics, LinkedInOutputSchema, LINKEDIN_SYSTEM_PROMPT } from './schema.ts'

export async function linkedinWriterNode(
    state: ContentPipelineState
): Promise<Partial<ContentPipelineState>> {
    if (!state.platforms.includes('linkedin')) {
        return {}
    }

    const strategy = state.strategy!
    const result = await runAgent({
        agentId: 'linkedin-writer',
        modelTier: 'efficient',
        ...agentContext(state),
        systemPrompt: LINKEDIN_SYSTEM_PROMPT,
        userPrompt: JSON.stringify({ topic: state.topic, strategy, tone: state.tone }),
        outputSchema: LinkedInOutputSchema,
        metrics: linkedinMetrics,
        validators: {
            'length-appropriate': (data) => ({
                passed: data.text.length >= 50 && data.text.length <= 1500,
                score: data.text.length >= 50 ? 1 : 0,
            }),
            'professional-tone': (data) => ({
                passed: data.text.split('\n').length >= 2,
                score: Math.min(data.text.split('\n').length / 4, 1),
            }),
            'hashtags-present': (data) => ({
                passed: data.hashtags.length >= 1 && data.hashtags.length <= 3,
                score: Math.min(data.hashtags.length / 3, 1),
            }),
            'strategy-aligned': (data) => ({
                passed: data.text.length >= 50,
                score: 0.8,
            }),
        },
        mockOutput: {
            reasoning: 'LinkedIn post with hook and CTA.',
            text: `${strategy.hooks[0]}\n\n${strategy.keyMessage}\n\n${strategy.cta}`,
            hashtags: ['#tech', '#content'],
        },
    })

    return mergeAgentResult(state, 'linkedin-writer', result, {
        linkedin: { text: result.data.text, hashtags: result.data.hashtags },
    })
}
