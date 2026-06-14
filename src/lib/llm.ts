import { initChatModel } from 'langchain/chat_models/universal'
import { TOKEN_LIMITS } from './limits.ts'

export type ModelTier = 'capable' | 'efficient'
export type LlmProvider = 'groq' | 'ollama' | 'openai'

interface ProviderConfig {
    apiKeyEnv?: string
    models: Record<ModelTier, string>
    extra?: Record<string, unknown>
}

const PROVIDERS: Record<LlmProvider, ProviderConfig> = {
    groq: {
        apiKeyEnv: 'GROQ_API_KEY',
        models: {
            capable: 'llama-3.3-70b-versatile',
            efficient: 'llama-3.1-8b-instant',
        },
    },
    ollama: {
        models: {
            capable: 'llama3.2',
            efficient: 'llama3.2',
        },
        extra: {
            baseUrl: process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434',
        },
    },
    openai: {
        apiKeyEnv: 'OPENAI_API_KEY',
        models: {
            capable: 'gpt-4o',
            efficient: 'gpt-4o-mini',
        },
    },
}

export function getProvider(): LlmProvider {
    const provider = process.env.LLM_PROVIDER ?? 'groq'
    if (provider in PROVIDERS) {
        return provider as LlmProvider
    }
    return 'groq'
}

function getModelName(tier: ModelTier): string {
    const provider = getProvider()
    const envKey = tier === 'capable' ? 'LLM_MODEL_CAPABLE' : 'LLM_MODEL_EFFICIENT'
    return process.env[envKey] ?? PROVIDERS[provider].models[tier]
}

export function hasLlmConfigured(): boolean {
    const provider = getProvider()
    const config = PROVIDERS[provider]

    if (provider === 'ollama') {
        return true
    }

    return Boolean(config.apiKeyEnv && process.env[config.apiKeyEnv])
}

export async function createModel(tier: ModelTier = 'efficient') {
    const provider = getProvider()
    const config = PROVIDERS[provider]

    if (!hasLlmConfigured()) {
        return null
    }

    return initChatModel(getModelName(tier), {
        modelProvider: provider,
        temperature: tier === 'capable' ? 0.3 : 0.5,
        maxTokens: tier === 'capable' ? TOKEN_LIMITS.capableMaxTokens : TOKEN_LIMITS.efficientMaxTokens,
        ...config.extra,
    })
}

export function getStructuredOutputMethod(): 'jsonMode' | 'functionCalling' {
    const provider = getProvider()
    if (provider === 'groq' || provider === 'ollama') {
        return 'jsonMode'
    }
    return 'functionCalling'
}
