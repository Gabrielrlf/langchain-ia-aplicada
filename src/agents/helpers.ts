import type { ContentPipelineState } from '../../graph/content-pipeline/state.ts'
import type { AgentRunResult } from '../baseAgent.ts'

export function agentContext(state: ContentPipelineState) {
    return {
        language: state.language,
        platforms: state.platforms,
    }
}

export function mergeAgentResult<T>(
    state: ContentPipelineState,
    agentId: string,
    result: AgentRunResult<T>,
    fields: Partial<ContentPipelineState> = {}
): Partial<ContentPipelineState> {
    return {
        ...fields,
        agentEvaluations: {
            ...state.agentEvaluations,
            [agentId]: result.evaluation,
        },
        agentReports: {
            ...state.agentReports,
            [agentId]: result.report,
        },
        trace: [
            ...(state.trace ?? []),
            { agent: agentId, reasoning: result.reasoning, usedLlm: result.usedLlm },
        ],
    }
}
