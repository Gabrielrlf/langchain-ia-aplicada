import { z } from 'zod/v3'
import type { AgentEvaluation, Platform } from '../../agents/types.ts'
import { LanguageSchema, type Language } from '../../lib/language.ts'

export const AgentReportSchema = z.object({
    agentId: z.string(),
    agentName: z.string(),
    done: z.array(z.string()),
    validation: z.array(z.string()),
    attention: z.array(z.string()),
})

export const PlatformSchema = z.enum(['linkedin', 'twitter', 'instagram'])

export const TraceEntrySchema = z.object({
    agent: z.string(),
    reasoning: z.string(),
    usedLlm: z.boolean(),
})

export const ContentPipelineStateSchema = z.object({
    input: z.string(),
    language: LanguageSchema.default('portuguese'),
    topic: z.string().default(''),
    platforms: z.array(PlatformSchema).min(1).max(3),
    tone: z.string().default('professional'),
    brief: z.string().default(''),
    audience: z.string().default(''),
    research: z
        .object({
            context: z.string(),
            insights: z.array(z.string()),
            angles: z.array(z.string()),
        })
        .optional(),
    strategy: z
        .object({
            angle: z.string(),
            hooks: z.array(z.string()),
            keyMessage: z.string(),
            cta: z.string(),
            toneGuidance: z.string(),
        })
        .optional(),
    linkedin: z
        .object({
            text: z.string(),
            hashtags: z.array(z.string()),
        })
        .optional(),
    twitter: z
        .object({
            tweets: z.array(z.string()),
            hashtags: z.array(z.string()),
        })
        .optional(),
    instagram: z
        .object({
            caption: z.string(),
            slides: z.array(z.string()),
            hashtags: z.array(z.string()),
        })
        .optional(),
    review: z
        .object({
            approved: z.boolean(),
            score: z.number(),
            feedback: z.array(z.string()),
            revisions: z.array(z.string()).optional(),
        })
        .optional(),
    output: z.string().default(''),
    platformsFromUser: z.boolean().default(false),
    agentEvaluations: z
        .record(z.string(), z.custom<AgentEvaluation>())
        .default({}),
    agentReports: z
        .record(z.string(), AgentReportSchema)
        .default({}),
    trace: z.array(TraceEntrySchema).default([]),
})

export type ContentPipelineState = z.infer<typeof ContentPipelineStateSchema>

export function createInitialState(
    input: string,
    options: {
        platforms: Platform[]
        language?: Language
    }
): ContentPipelineState {
    return ContentPipelineStateSchema.parse({
        input,
        platforms: options.platforms,
        platformsFromUser: true,
        language: options.language ?? 'portuguese',
    })
}

export type { Language }
