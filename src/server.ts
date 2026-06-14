import Fastify from "fastify";
import { buildGraph } from "./graph/graph.ts";
import { buildContentPipeline } from "./graph/content-pipeline/graph.ts";
import { createInitialState } from "./graph/content-pipeline/state.ts";
import { normalizeLanguage } from "./lib/language.ts";
import { buildApiResponse } from "./lib/limits.ts";
import { formatPipelineError } from "./lib/apiErrors.ts";
import { HumanMessage } from "langchain";

const graph = buildGraph()
const contentPipeline = buildContentPipeline()

export const createServer = ( ) => {
    const app = Fastify({ logger: false })

    app.post('/chat', {
        schema: {
            body: {
                type: 'object',
                required: ['question'],
                properties:  {
                    question: { type: 'string', minLength: 5}
                }
            }
        }
    }, async (request, reply) => {
        try {

            const { question } = request.body as { question: string }
            const response = await graph.invoke({
                messages: [new HumanMessage(question)]
            })

            return reply.send(response.output)
        } catch (error) {
            console.error('Error handling /chat request:', error)
            return reply.code(500)
        }
    })

    app.post('/content', {
        schema: {
            body: {
                type: 'object',
                required: ['topic', 'platforms'],
                properties: {
                    topic: { type: 'string', minLength: 3, maxLength: 200 },
                    platforms: {
                        type: 'array',
                        minItems: 1,
                        maxItems: 3,
                        uniqueItems: true,
                        items: { type: 'string', enum: ['linkedin', 'twitter', 'instagram'] },
                    },
                    language: {
                        type: 'string',
                        enum: [
                            'english', 'inglês', 'ingles',
                            'portuguese', 'português', 'portugues',
                            'spanish', 'espanhol',
                        ],
                    },
                    compact: { type: 'boolean', default: true },
                },
            },
        },
    }, async (request, reply) => {
        try {
            const { topic, platforms, language, compact } = request.body as {
                topic: string
                platforms: ('linkedin' | 'twitter' | 'instagram')[]
                language?: string
                compact?: boolean
            }

            const response = await contentPipeline.invoke(
                createInitialState(topic, {
                    platforms,
                    language: language ? normalizeLanguage(language) : undefined,
                })
            )

            const fullOutput = JSON.parse(response.output)
            return reply.send(buildApiResponse(fullOutput, compact !== false))
        } catch (error) {
            if (error instanceof Error && error.message.startsWith('Invalid language')) {
                return reply.code(400).send({ error: 'invalid_language', message: error.message })
            }
            console.error('Error handling /content request:', error)
            const { statusCode, body } = formatPipelineError(error)
            return reply.code(statusCode).send(body)
        }
    })

    return app
}