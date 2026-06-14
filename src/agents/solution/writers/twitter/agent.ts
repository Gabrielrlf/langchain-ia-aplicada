import type { ContentPipelineState } from '../../../../graph/content-pipeline/state.ts'
import { runAgent } from '../../../baseAgent.ts'
import { agentContext, mergeAgentResult } from '../../../helpers.ts'
import { twitterMetrics, TwitterOutputSchema, TWITTER_SYSTEM_PROMPT } from './schema.ts'

export async function twitterWriterNode(
    state: ContentPipelineState
): Promise<Partial<ContentPipelineState>> {
    if (!state.platforms.includes('twitter')) {
        return {}
    }

    const strategy = state.strategy!
    const result = await runAgent({
        agentId: 'twitter-writer',
        modelTier: 'efficient',
        ...agentContext(state),
        systemPrompt: TWITTER_SYSTEM_PROMPT,
        userPrompt: JSON.stringify({ topic: state.topic, strategy }),
        outputSchema: TwitterOutputSchema,
        metrics: twitterMetrics,
        validators: {
            'tweet-length': (data) => {
                const allValid = data.tweets.every((t) => t.length <= 280)
                return { passed: allValid, score: allValid ? 1 : 0 }
            },
            'hook-first': (data) => ({
                passed: (data.tweets[0]?.length ?? 0) >= 10,
                score: Math.min((data.tweets[0]?.length ?? 0) / 50, 1),
            }),
            'thread-coherent': (data) => ({
                passed: data.tweets.length >= 1 && data.tweets.length <= 3,
                score: 1,
            }),
            'cta-included': (data) => ({
                passed: (data.tweets.at(-1)?.length ?? 0) >= 3,
                score: 0.7,
            }),
        },
        mockOutput: {
            reasoning: 'Concise tweet with hook.',
            tweets: [`${strategy.hooks[0]} — ${strategy.keyMessage.slice(0, 180)}`],
            hashtags: ['#tech'],
        },
    })

    return mergeAgentResult(state, 'twitter-writer', result, {
        twitter: { tweets: result.data.tweets, hashtags: result.data.hashtags },
    })
}
