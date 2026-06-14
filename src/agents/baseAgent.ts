import type { z } from 'zod/v3'
import type { Language } from '../lib/language.ts'
import { languageInstruction } from '../lib/language.ts'
import { concisenessInstruction, platformsInstruction } from '../lib/limits.ts'
import {
    createModel,
    getStructuredOutputMethod,
    hasLlmConfigured,
    type ModelTier,
} from '../lib/llm.ts'
import { invokeWithJsonSchema } from '../lib/jsonOutput.ts'
import {
    buildChecks,
    evaluateAgent,
    type AgentEvaluation,
} from './metrics.ts'
import type { AgentMetricsDefinition } from './types.ts'
import { buildRuntimeReport, type AgentReport } from './reports.ts'

export interface RunAgentOptions<TSchema extends z.ZodType> {
    agentId: string
    modelTier: ModelTier
    systemPrompt: string
    userPrompt: string
    outputSchema: TSchema
    metrics: AgentMetricsDefinition
    language?: Language
    platforms?: string[]
    validators: Partial<
        Record<
            string,
            (data: z.infer<TSchema>) => { passed: boolean; score?: number; note?: string }
        >
    >
    mockOutput: z.infer<TSchema>
}

export interface AgentRunResult<T> {
    data: T
    evaluation: AgentEvaluation
    usedLlm: boolean
    reasoning: string
    report: AgentReport
}

export async function runAgent<TSchema extends z.ZodType>(
    options: RunAgentOptions<TSchema>
): Promise<AgentRunResult<z.infer<TSchema>>> {
    const {
        agentId,
        modelTier,
        systemPrompt,
        userPrompt,
        outputSchema,
        metrics,
        validators,
        mockOutput,
    } = options

    const languageBlock = options.language
        ? `\n\n## Language\n${languageInstruction(options.language)}`
        : ''

    const platformsBlock = options.platforms?.length
        ? `\n\n## Platforms\n${platformsInstruction(options.platforms)}`
        : ''

    const concisenessBlock = `\n\n## Token budget\n${concisenessInstruction()}`

    let data: z.infer<TSchema>
    let reasoning: string
    let usedLlm = false

    if (hasLlmConfigured()) {
        const model = await createModel(modelTier)
        if (!model) {
            throw new Error(`Model not available for agent ${agentId}`)
        }

        const method = getStructuredOutputMethod()

        if (method === 'jsonMode') {
            data = await invokeWithJsonSchema({
                model,
                systemPrompt: systemPrompt + languageBlock + platformsBlock + concisenessBlock,
                userPrompt,
                outputSchema,
                mockOutput,
            })
        } else {
            const structured = model.withStructuredOutput(outputSchema, { method })
            const result = await structured.invoke([
                { role: 'system', content: systemPrompt + languageBlock + platformsBlock + concisenessBlock },
                { role: 'user', content: userPrompt },
            ])
            data = result as z.infer<TSchema>
        }

        reasoning = (data as { reasoning?: string }).reasoning ?? 'No reasoning provided'
        usedLlm = true
    } else {
        data = mockOutput
        reasoning = (mockOutput as { reasoning?: string }).reasoning ?? 'Mock mode — configure GROQ_API_KEY ou use LLM_PROVIDER=ollama'
    }

    const parsed = outputSchema.safeParse(data)
    if (!parsed.success) {
        throw new Error(
            `[${agentId}] Schema validation failed: ${parsed.error.message}`
        )
    }

    const checks = buildChecks(
        metrics,
        Object.fromEntries(
            Object.entries(validators).map(([id, fn]) => [
                id,
                () => (fn ? fn(parsed.data) : { passed: false, note: 'Validator not implemented' }),
            ])
        )
    )
    const evaluation = evaluateAgent(metrics, checks)

    return {
        data: parsed.data,
        evaluation,
        usedLlm,
        reasoning,
        report: buildRuntimeReport(agentId, evaluation, usedLlm),
    }
}
