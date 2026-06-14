interface ApiErrorResponse {
    statusCode: number
    body: {
        error: string
        message: string
        action?: string
    }
}

export function formatPipelineError(error: unknown): ApiErrorResponse {
    const message = error instanceof Error ? error.message : String(error)
    const name = error instanceof Error ? error.name : ''

    if (
        name === 'InsufficientQuotaError' ||
        message.includes('exceeded your current quota') ||
        message.includes('insufficient_quota')
    ) {
        return {
            statusCode: 402,
            body: {
                error: 'llm_quota_exceeded',
                message:
                    'Cota do provedor LLM esgotada. Use Groq (grátis) ou Ollama (local). Veja .env.example.',
                action: 'https://console.groq.com/keys',
            },
        }
    }

    if (
        message.includes('ECONNREFUSED') &&
        message.includes('11434')
    ) {
        return {
            statusCode: 503,
            body: {
                error: 'ollama_not_running',
                message:
                    'Ollama não está rodando. Instale em https://ollama.com e execute: ollama pull llama3.2',
                action: 'https://ollama.com/download',
            },
        }
    }

    if (message.includes('429') || message.includes('rate limit')) {
        return {
            statusCode: 429,
            body: {
                error: 'openai_rate_limit',
                message: 'Limite de requisições da OpenAI atingido. Aguarde e tente novamente.',
                action: 'https://platform.openai.com/usage',
            },
        }
    }

    if (message.includes('OUTPUT_PARSING_FAILURE') || message.includes('Failed to parse')) {
        return {
            statusCode: 502,
            body: {
                error: 'llm_output_parse_failed',
                message:
                    'O modelo retornou JSON em formato incorreto. Tente novamente — o sistema já faz retry automático.',
            },
        }
    }

    if (message.includes('tool_use_failed') || message.includes('Failed to call a function')) {
        return {
            statusCode: 502,
            body: {
                error: 'llm_structured_output_failed',
                message:
                    'O modelo falhou ao gerar JSON estruturado. Tente novamente ou use LLM_PROVIDER=ollama.',
            },
        }
    }

    if (message.includes('invalid_api_key') || message.includes('Incorrect API key')) {
        return {
            statusCode: 401,
            body: {
                error: 'llm_invalid_key',
                message: 'API key inválida. Verifique GROQ_API_KEY ou OPENAI_API_KEY no .env.',
                action: 'https://console.groq.com/keys',
            },
        }
    }

    return {
        statusCode: 500,
        body: {
            error: 'content_pipeline_failed',
            message: 'Falha ao processar a pipeline de conteúdo.',
        },
    }
}
