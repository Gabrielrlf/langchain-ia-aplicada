export const TOKEN_LIMITS = {
    capableMaxTokens: 800,
    efficientMaxTokens: 500,
} as const

export const CONTENT_LIMITS = {
    reasoningMaxChars: 200,
    briefMaxChars: 300,
    contextMaxChars: 400,
    keyMessageMaxChars: 200,
    maxInsights: 3,
    maxAngles: 2,
    maxHooks: 2,
    maxHashtags: 3,
    linkedinMaxChars: 1500,
    maxTweets: 3,
    maxSlides: 4,
    maxReviewFeedback: 3,
    reviewFeedbackMaxChars: 120,
} as const

export function concisenessInstruction(): string {
    const l = CONTENT_LIMITS
    return `Be concise to save tokens:
- reasoning: max ${l.reasoningMaxChars} chars
- insights: max ${l.maxInsights} items
- angles: max ${l.maxAngles} items
- hooks: max ${l.maxHooks} items
- hashtags: max ${l.maxHashtags} per platform
- twitter: max ${l.maxTweets} tweets
- instagram slides: max ${l.maxSlides}`
}

export function platformsInstruction(platforms: string[]): string {
    return `Generate content ONLY for these platforms: ${platforms.join(', ')}. Do NOT mention or prepare content for other networks.`
}

export interface ApiOutput {
    topic: string
    language: string
    platforms: string[]
    posts: Record<string, unknown>
    review: { approved: boolean; score: number; feedback?: string[] }
    trace?: unknown[]
    reports?: Record<string, unknown>
}

export function buildApiResponse(output: ApiOutput, compact = true): ApiOutput {
    if (!compact) {
        return output
    }

    return {
        topic: output.topic,
        language: output.language,
        platforms: output.platforms,
        posts: output.posts,
        review: {
            approved: output.review.approved,
            score: output.review.score,
        },
    }
}
