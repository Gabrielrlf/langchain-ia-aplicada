import type { ContentPipelineState } from '../../../../graph/content-pipeline/state.ts'
import { runAgent } from '../../../baseAgent.ts'
import { agentContext, mergeAgentResult } from '../../../helpers.ts'
import { instagramMetrics, InstagramOutputSchema, INSTAGRAM_SYSTEM_PROMPT } from './schema.ts'

export async function instagramWriterNode(
    state: ContentPipelineState
): Promise<Partial<ContentPipelineState>> {
    if (!state.platforms.includes('instagram')) {
        return {}
    }

    const strategy = state.strategy!
    const result = await runAgent({
        agentId: 'instagram-writer',
        modelTier: 'efficient',
        ...agentContext(state),
        systemPrompt: INSTAGRAM_SYSTEM_PROMPT,
        userPrompt: JSON.stringify({ topic: state.topic, strategy }),
        outputSchema: InstagramOutputSchema,
        metrics: instagramMetrics,
        validators: {
            'caption-length': (data) => ({
                passed: data.caption.length >= 30 && data.caption.length <= 800,
                score: data.caption.length >= 30 ? 1 : 0,
            }),
            'slides-defined': (data) => ({
                passed: data.slides.length >= 1 && data.slides.length <= 4,
                score: 1,
            }),
            'hashtags-mix': (data) => ({
                passed: data.hashtags.length >= 3 && data.hashtags.length <= 8,
                score: 1,
            }),
            'visual-guidance': (data) => ({
                passed: data.slides.every((s) => s.length >= 5),
                score: 1,
            }),
        },
        mockOutput: {
            reasoning: 'Short carousel caption.',
            caption: `${strategy.hooks[0]}\n\n${strategy.keyMessage}\n\n${strategy.cta}`,
            slides: [
                `Slide 1: ${strategy.hooks[0]}`,
                `Slide 2: ${strategy.cta}`,
            ],
            hashtags: ['#tech', '#learning', '#content'],
        },
    })

    return mergeAgentResult(state, 'instagram-writer', result, {
        instagram: {
            caption: result.data.caption,
            slides: result.data.slides,
            hashtags: result.data.hashtags,
        },
    })
}
