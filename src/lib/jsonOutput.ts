import type { z } from 'zod/v3'

export function extractJsonFromText(text: string): unknown {
    const trimmed = text.trim()

    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
    const candidate = fenceMatch?.[1]?.trim() ?? trimmed

    try {
        return JSON.parse(candidate)
    } catch {
        const start = candidate.indexOf('{')
        const end = candidate.lastIndexOf('}')
        if (start >= 0 && end > start) {
            return JSON.parse(candidate.slice(start, end + 1))
        }
        throw new Error('No valid JSON object found in model response')
    }
}

export function buildJsonOutputInstructions(mockOutput: Record<string, unknown>): string {
    const keys = Object.keys(mockOutput).join(', ')

    return `

## Required JSON output (mandatory)
Return ONE JSON object with EXACTLY these top-level keys: ${keys}
Do NOT add other keys. Do NOT use nested structures unless shown in the example.

Example shape (replace values with real content):
${JSON.stringify(mockOutput, null, 2)}`
}

export async function invokeWithJsonSchema<TSchema extends z.ZodType>(options: {
    model: Awaited<ReturnType<typeof import('./llm.ts').createModel>>
    systemPrompt: string
    userPrompt: string
    outputSchema: TSchema
    mockOutput: z.infer<TSchema>
}): Promise<z.infer<TSchema>> {
    const { model, systemPrompt, userPrompt, outputSchema, mockOutput } = options

    if (!model) {
        throw new Error('Model not available')
    }

    const baseInstructions = buildJsonOutputInstructions(
        mockOutput as Record<string, unknown>
    )

    const attempts = [
        systemPrompt + baseInstructions,
        `${systemPrompt}${baseInstructions}

CORRECTION: Your previous answer used the wrong JSON shape.
Return ONLY a JSON object with keys: ${Object.keys(mockOutput as object).join(', ')}.`,
    ]

    let lastError: unknown

    for (const [index, system] of attempts.entries()) {
        try {
            const userContent =
                index === 0
                    ? userPrompt
                    : `${userPrompt}\n\nFix the JSON format. Use only the required keys from the system prompt.`

            const jsonModel = model.withConfig({
                response_format: { type: 'json_object' },
            })

            const response = await jsonModel.invoke([
                { role: 'system', content: system },
                { role: 'user', content: userContent },
            ])

            const text =
                typeof response.content === 'string'
                    ? response.content
                    : JSON.stringify(response.content)

            const raw = extractJsonFromText(text)
            const parsed = outputSchema.safeParse(raw)

            if (parsed.success) {
                return parsed.data
            }

            lastError = parsed.error
        } catch (error) {
            lastError = error
        }
    }

    throw lastError instanceof Error
        ? lastError
        : new Error('Failed to parse JSON from model response')
}
