import type { ContentPipelineState } from '../../../graph/content-pipeline/state.ts'
import type { FormatterOutput } from './schema.ts'

function buildFormattedOutput(state: ContentPipelineState): FormatterOutput['output'] {
    const posts: FormatterOutput['output']['posts'] = {}

    if (state.linkedin) posts.linkedin = state.linkedin
    if (state.twitter) posts.twitter = state.twitter
    if (state.instagram) posts.instagram = state.instagram

    return {
        topic: state.topic,
        language: state.language,
        platforms: state.platforms,
        posts,
        review: {
            approved: state.review?.approved ?? false,
            score: state.review?.score ?? 0,
            feedback: state.review?.feedback ?? [],
        },
        trace: state.trace ?? [],
        reports: state.agentReports,
    }
}

export async function formatterNode(
    state: ContentPipelineState
): Promise<Partial<ContentPipelineState>> {
    const output = buildFormattedOutput(state)

    return {
        output: JSON.stringify(
            {
                ...output,
                reports: state.agentReports,
            },
            null,
            2
        ),
    }
}
