import type { AgentCriterion, AgentEvaluation, AgentMetricsDefinition, CriterionResult } from '../types.ts'

export function evaluateAgent(
    definition: AgentMetricsDefinition,
    checks: Record<string, { passed: boolean; score?: number; note?: string }>
): AgentEvaluation {
    const criteria: CriterionResult[] = definition.criteria.map((criterion) => {
        const check = checks[criterion.id]
        const score = check?.score ?? (check?.passed ? 1 : 0)

        return {
            id: criterion.id,
            passed: check?.passed ?? false,
            score,
            note: check?.note,
        }
    })

    const overallScore = criteria.reduce((sum, result, index) => {
        const weight = definition.criteria[index]?.weight ?? 0
        return sum + result.score * weight
    }, 0)

    const passed = criteria.every((result) => result.passed)

    return {
        agentId: definition.agentId,
        criteria,
        overallScore,
        passed,
    }
}

export function buildChecks(
    definition: AgentMetricsDefinition,
    validators: Partial<Record<string, () => { passed: boolean; score?: number; note?: string }>>
): Record<string, { passed: boolean; score?: number; note?: string }> {
    const checks: Record<string, { passed: boolean; score?: number; note?: string }> = {}

    for (const criterion of definition.criteria) {
        const validator = validators[criterion.id]
        checks[criterion.id] = validator
            ? validator()
            : { passed: false, note: 'Validator not implemented' }
    }

    return checks
}

export function formatEvaluationSummary(evaluation: AgentEvaluation): string {
    const lines = evaluation.criteria.map((c) => {
        const status = c.passed ? 'PASS' : 'FAIL'
        return `[${status}] ${c.id}: ${c.score.toFixed(2)}${c.note ? ` — ${c.note}` : ''}`
    })

    return [
        `Agent: ${evaluation.agentId}`,
        `Score: ${evaluation.overallScore.toFixed(2)}`,
        ...lines,
    ].join('\n')
}

export function createCriterion(
    id: string,
    label: string,
    description: string,
    weight: number,
    designPrinciple: DesignPrinciple
): AgentCriterion {
    return { id, label, description, weight, designPrinciple }
}
