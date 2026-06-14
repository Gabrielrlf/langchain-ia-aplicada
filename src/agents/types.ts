export type DesignPrinciple =
    | 'simplicity'
    | 'transparency'
    | 'aci'
    | 'modularity'
    | 'evaluation'

export type WorkflowPattern =
    | 'routing'
    | 'prompt-chaining'
    | 'parallelization'
    | 'orchestrator-workers'
    | 'evaluator-optimizer'

export interface AgentCriterion {
    id: string
    label: string
    description: string
    weight: number
    designPrinciple: DesignPrinciple
}

export interface AgentMetricsDefinition {
    agentId: string
    agentName: string
    workflowPattern: WorkflowPattern
    criteria: AgentCriterion[]
}

export interface CriterionResult {
    id: string
    passed: boolean
    score: number
    note?: string
}

export interface AgentEvaluation {
    agentId: string
    criteria: CriterionResult[]
    overallScore: number
    passed: boolean
}

export type Platform = 'linkedin' | 'twitter' | 'instagram'

export interface AgentDefinition {
    id: string
    name: string
    role: string
    workflowPattern: WorkflowPattern
    responsibility: string
    modelTier: 'capable' | 'efficient'
}
