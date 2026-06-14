export interface AgentReport {
    agentId: string
    agentName: string
    done: string[]
    validation: string[]
    attention: string[]
}

export const agentReports: Record<string, Omit<AgentReport, 'agentId'>> = {
    orchestrator: {
        agentName: 'Orquestrador',
        done: [
            'Extraiu tema, tom e audiência do input',
            'Definiu plataformas alvo (linkedin, twitter, instagram)',
            'Gerou brief acionável para agentes downstream',
        ],
        validation: [
            'Verificar se topic.length >= 3',
            'Confirmar que platforms contém apenas valores válidos',
            'Checar métricas: topic-extracted, platforms-routed, reasoning-transparent, brief-actionable',
            'Testar com platforms explícitas vs default (linkedin + twitter)',
        ],
        attention: [
            'Não escreve posts — só classifica e roteia',
            'Plataformas do usuário têm prioridade sobre inferência do LLM',
            'Brief vago prejudica todos os agentes downstream',
        ],
    },
    researcher: {
        agentName: 'Pesquisador',
        done: [
            'Enriqueceu o tema com contexto factual',
            'Gerou 2-5 insights específicos',
            'Definiu 1-3 ângulos de conteúdo',
        ],
        validation: [
            'Verificar insights.length entre 2 e 5',
            'Confirmar context.length >= 20',
            'Checar se angles são distintos entre si',
            'Validar métricas no agentEvaluations.researcher',
        ],
        attention: [
            'Usa apenas conhecimento do modelo — sem web search',
            'Insights genéricos ("seja criativo") falham na métrica',
            'Não escreve posts finais',
        ],
    },
    strategist: {
        agentName: 'Estrategista',
        done: [
            'Definiu ângulo dominante do conteúdo',
            'Criou hooks de abertura (1-3)',
            'Estabeleceu keyMessage e CTA',
            'Definiu toneGuidance para writers',
        ],
        validation: [
            'Verificar se hooks são distintos e acionáveis',
            'Confirmar CTA explícito e específico',
            'Checar alinhamento entre angle e keyMessage',
            'Validar métricas: angle-clear, hooks-strong, cta-defined, message-coherent',
        ],
        attention: [
            'Um único ângulo — múltiplas narrativas confundem writers',
            'Não escreve por plataforma — isso é papel dos writers',
            'CTA fraco reduz engajamento em todas as plataformas',
        ],
    },
    'linkedin-writer': {
        agentName: 'LinkedIn Writer',
        done: [
            'Gerou post profissional com parágrafos curtos',
            'Incluiu hook na primeira linha',
            'Adicionou hashtags relevantes (1-5)',
        ],
        validation: [
            'Verificar text.length entre 50 e 3000',
            'Confirmar presença de CTA da estratégia',
            'Checar hashtags sem spam (> 5 falha métrica)',
            'Validar tom profissional e parágrafos curtos',
        ],
        attention: [
            'Executa estratégia — não redefine tom ou ângulo',
            'Máximo 2 emojis',
            'Ignorado se linkedin não está em platforms',
        ],
    },
    'twitter-writer': {
        agentName: 'Twitter Writer',
        done: [
            'Gerou tweet(s) ou thread',
            'Hook no primeiro tweet',
            'CTA no último tweet',
        ],
        validation: [
            'Cada tweet deve ter <= 280 caracteres',
            'Verificar coerência narrativa entre tweets',
            'Confirmar hashtags <= 3',
            'Validar métricas: tweet-length, hook-first, thread-coherent, cta-included',
        ],
        attention: [
            'Tweet acima de 280 chars é rejeitado pela métrica',
            'Thread longa demais aumenta custo sem ganho',
            'Ignorado se twitter não está em platforms',
        ],
    },
    'instagram-writer': {
        agentName: 'Instagram Writer',
        done: [
            'Gerou legenda com hook na primeira linha',
            'Definiu slides de carrossel (1-10)',
            'Adicionou mix de hashtags (5-15)',
        ],
        validation: [
            'Verificar caption.length entre 30 e 2200',
            'Confirmar slides com texto escaneável',
            'Checar mix broad + niche em hashtags',
            'Validar métricas: caption-length, slides-defined, hashtags-mix',
        ],
        attention: [
            'Primeira linha da legenda é visível antes do "mais"',
            'Slides são sugestões de overlay — não design visual',
            'Ignorado se instagram não está em platforms',
        ],
    },
    reviewer: {
        agentName: 'Revisor (Brand Guardian)',
        done: [
            'Avaliou posts de todas as plataformas geradas',
            'Atribuiu score 0-1 com critérios ponderados',
            'Emitiu feedback acionável por plataforma',
            'Decidiu approved (true se score >= 0.7)',
        ],
        validation: [
            'Verificar review.score entre 0 e 1',
            'Confirmar feedback específico por plataforma',
            'Checar approved coerente com score',
            'Validar ausência de claims não substanciados',
        ],
        attention: [
            'Não reescreve posts — só avalia',
            'Score < 0.7 deveria acionar refinamento (futuro)',
            'Brand safety é critério eliminatório',
        ],
    },
    formatter: {
        agentName: 'Formatador',
        done: [
            'Montou JSON final com posts por plataforma',
            'Incluiu review e trace de transparência',
            'Normalizou estrutura para resposta da API',
        ],
        validation: [
            'Verificar JSON parseável em response.output',
            'Confirmar apenas plataformas solicitadas no output',
            'Checar trace com entrada de cada agente',
            'Validar review.score e review.feedback presentes',
        ],
        attention: [
            'Não altera conteúdo dos posts — só estrutura',
            'Output é string JSON — API faz parse antes de enviar',
            'Trace expõe reasoning de cada agente',
        ],
    },
    architect: {
        agentName: 'Arquiteto',
        done: [
            'Definiu estrutura de pastas do agente',
            'Especificou contratos de state (input/output)',
            'Mapeou padrão de workflow (routing, chaining, etc.)',
        ],
        validation: [
            'Verificar agente com responsabilidade única',
            'Confirmar schemas Zod para input e output',
            'Checar state.ts atualizado com novos campos',
            'Validar que modelo tier está definido (capable/efficient)',
        ],
        attention: [
            'Consultar antes de implementar qualquer agente novo',
            'Mudanças no state afetam todos os nós downstream',
            'Modularidade — nova plataforma = novo writer, não refactor do grafo',
        ],
    },
    'graph-engineer': {
        agentName: 'Engenheiro de Grafos',
        done: [
            'Implementou nós e edges no LangGraph',
            'Configurou execução paralela dos writers',
            'Conectou fluxo orchestrator → researcher → strategist → writers → reviewer → formatter',
        ],
        validation: [
            'Rodar npm test — tests/content-pipeline.e2e.test.ts',
            'Verificar cada nó retorna Partial<ContentPipelineState>',
            'Confirmar writers em Promise.all (paralelo)',
            'Testar langgraph:serve com content-pipeline',
        ],
        attention: [
            'Conditional edges só no orquestrador e revisor',
            'StateGraph usa ContentPipelineStateSchema',
            'Erro em um nó interrompe toda a pipeline',
        ],
    },
    'prompt-engineer': {
        agentName: 'Engenheiro de Prompts',
        done: [
            'Escreveu ou revisou system prompt do agente',
            'Definiu regras de output e edge cases',
            'Garantiu campo reasoning para transparência',
        ],
        validation: [
            'Testar prompt com 3+ inputs variados (mock e LLM)',
            'Verificar structured output passa no Zod schema',
            'Checar se edge cases estão documentados no prompt',
            'Validar que responsabilidade única está explícita',
        ],
        attention: [
            'Prompts vagos geram outputs inconsistentes',
            'reasoning é obrigatório em todos os agentes',
            'Testar com e sem OPENAI_API_KEY (mock mode)',
        ],
    },
    'api-engineer': {
        agentName: 'Engenheiro de API',
        done: [
            'Implementou ou revisou endpoint Fastify',
            'Definiu schema de validação do body',
            'Configurou tratamento de erros HTTP',
        ],
        validation: [
            'Testar POST /content com curl ou app.inject',
            'Verificar 400 para topic < 3 chars',
            'Confirmar resposta JSON parseada (não string)',
            'Testar filtro de platforms',
        ],
        attention: [
            'Endpoint legado /chat permanece para demo uppercase/lowercase',
            '/content retorna JSON do formatador',
            'Erros 500 devem incluir { error } sem expor stack',
        ],
    },
    qa: {
        agentName: 'QA / Testes',
        done: [
            'Escreveu ou executou testes e2e',
            'Validou métricas e agentEvaluations',
            'Confirmou mock mode sem API key',
        ],
        validation: [
            'Rodar npm test — todos devem passar',
            'Verificar testes em tests/content-pipeline.e2e.test.ts',
            'Confirmar testes legados em tests/router.e2e.test.ts',
            'Checar agentEvaluations.passed em cada agente',
        ],
        attention: [
            'Testes devem passar sem OPENAI_API_KEY',
            'Mock mode não substitui teste com LLM real',
            'Novos agentes precisam de teste e2e correspondente',
        ],
    },
}

export function buildRuntimeReport(
    agentId: string,
    evaluation: import('./types.ts').AgentEvaluation,
    usedLlm: boolean
): AgentReport {
    const base = getAgentReport(agentId)

    const failedCriteria = evaluation.criteria
        .filter((c) => !c.passed)
        .map((c) => `[FALHOU] ${c.id}${c.note ? `: ${c.note}` : ''}`)

    return {
        ...base,
        validation: [
            ...base.validation,
            ...failedCriteria,
            `Score geral: ${evaluation.overallScore.toFixed(2)} (${evaluation.passed ? 'aprovado' : 'reprovado'})`,
        ],
        attention: [
            ...base.attention,
            ...(usedLlm ? [] : ['Executou em mock mode — configure GROQ_API_KEY (grátis) ou LLM_PROVIDER=ollama']),
        ],
    }
}

export function getAgentReport(agentId: string): AgentReport {
    const template = agentReports[agentId]
    if (!template) {
        return {
            agentId,
            agentName: agentId,
            done: ['Execução concluída'],
            validation: ['Verificar output do agente'],
            attention: ['Relatório não configurado para este agente'],
        }
    }

    return { agentId, ...template }
}
