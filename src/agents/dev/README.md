# Agentes de Implementação

Skills de steering em `.cursor/skills/dev-*/`. Não rodam na pipeline.

| ID | Skill | Responsabilidade |
|----|-------|------------------|
| architect | `dev-architect` | Estrutura, state, contratos |
| graph-engineer | `dev-graph-engineer` | LangGraph nodes e edges |
| prompt-engineer | `dev-prompt-engineer` | System prompts e ACI |
| api-engineer | `dev-api-engineer` | Endpoints Fastify |
| qa | `dev-qa` | Testes e2e e métricas |

## Ordem de uso

1. `dev-architect` — antes de criar novos agentes
2. `dev-graph-engineer` + `dev-prompt-engineer` — implementação
3. `dev-api-engineer` — exposição HTTP
4. `dev-qa` — validação final
