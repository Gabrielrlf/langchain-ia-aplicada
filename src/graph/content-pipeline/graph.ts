import { END, START, StateGraph } from '@langchain/langgraph'
import { orchestratorNode } from '../../agents/solution/orchestrator/agent.ts'
import { researcherNode } from '../../agents/solution/researcher/agent.ts'
import { strategistNode } from '../../agents/solution/strategist/agent.ts'
import { linkedinWriterNode } from '../../agents/solution/writers/linkedin/agent.ts'
import { twitterWriterNode } from '../../agents/solution/writers/twitter/agent.ts'
import { instagramWriterNode } from '../../agents/solution/writers/instagram/agent.ts'
import { reviewerNode } from '../../agents/solution/reviewer/agent.ts'
import { formatterNode } from '../../agents/solution/formatter/agent.ts'
import { ContentPipelineStateSchema, type ContentPipelineState } from './state.ts'

async function writersNode(state: ContentPipelineState): Promise<Partial<ContentPipelineState>> {
    const tasks: Promise<Partial<ContentPipelineState>>[] = []

    if (state.platforms.includes('linkedin')) {
        tasks.push(linkedinWriterNode(state))
    }
    if (state.platforms.includes('twitter')) {
        tasks.push(twitterWriterNode(state))
    }
    if (state.platforms.includes('instagram')) {
        tasks.push(instagramWriterNode(state))
    }

    const results = await Promise.all(tasks)

    const merged: Partial<ContentPipelineState> = {
        agentEvaluations: { ...state.agentEvaluations },
        agentReports: { ...state.agentReports },
        trace: [...(state.trace ?? [])],
    }

    for (const result of results) {
        Object.assign(merged, {
            linkedin: result.linkedin ?? merged.linkedin,
            twitter: result.twitter ?? merged.twitter,
            instagram: result.instagram ?? merged.instagram,
            agentEvaluations: { ...merged.agentEvaluations, ...result.agentEvaluations },
            agentReports: { ...merged.agentReports, ...result.agentReports },
            trace: [...(merged.trace ?? []), ...(result.trace?.slice(-1) ?? [])],
        })
    }

    return merged
}

export function buildContentPipeline() {
    const workflow = new StateGraph({
        stateSchema: ContentPipelineStateSchema,
    })
        .addNode('orchestrator', orchestratorNode)
        .addNode('researcher', researcherNode)
        .addNode('strategist', strategistNode)
        .addNode('writers', writersNode)
        .addNode('reviewer', reviewerNode)
        .addNode('formatter', formatterNode)
        .addEdge(START, 'orchestrator')
        .addEdge('orchestrator', 'researcher')
        .addEdge('researcher', 'strategist')
        .addEdge('strategist', 'writers')
        .addEdge('writers', 'reviewer')
        .addConditionalEdges(
            'reviewer',
            (state: ContentPipelineState) =>
                state.review?.approved ? 'approved' : 'needs_revision',
            {
                approved: 'formatter',
                needs_revision: 'formatter',
            }
        )
        .addEdge('formatter', END)

    return workflow.compile()
}
