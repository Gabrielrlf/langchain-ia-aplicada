# Lagchain — Pipeline de Conteúdo para Redes Sociais

Aplicação em **TypeScript** que usa **LangChain** e **LangGraph** para gerar conteúdo multiplataforma (LinkedIn, Twitter/X e Instagram) a partir de um único tema.

Você envia um tópico e a pipeline executa uma sequência de agentes especializados — cada um com responsabilidade única — que pesquisam, estrategizam, escrevem, revisam e formatam a saída final em JSON.

---

## O que a aplicação faz

| Entrada | Saída |
|---------|-------|
| Tema + plataformas + idioma | Posts prontos por rede social, score de revisão, trace de agentes e relatórios |

**Exemplo de caso de uso:** transformar `"LangGraph para iniciantes"` em post LinkedIn, thread no Twitter e legenda Instagram — no idioma escolhido.

---

## Arquitetura

A solução segue o padrão **workflow com LangGraph** (orquestração fixa por código), inspirado em boas práticas de agentes: simplicidade, transparência e modularidade.

```mermaid
flowchart LR
    API["Fastify API\nPOST /content"] --> Graph["LangGraph\ncontent-pipeline"]

    Graph --> O[Orquestrador]
    O --> R[Pesquisador]
    R --> S[Estrategista]
    S --> W[Writers paralelos]
    W --> Rev[Revisor]
    Rev --> F[Formatador]
    F --> JSON[JSON final]
```

### Padrões de workflow

| Padrão | Onde |
|--------|------|
| **Routing** | Orquestrador — classifica input e define plataformas |
| **Prompt chaining** | Pesquisador → Estrategista → Formatador |
| **Parallelization** | Writers LinkedIn / Twitter / Instagram em `Promise.all` |
| **Evaluator-optimizer** | Revisor — score, feedback e aprovação |

### Stack

- **Runtime:** Node.js 20+
- **API:** Fastify
- **Orquestração:** LangGraph (`StateGraph`)
- **LLM:** LangChain `initChatModel` (Groq, Ollama ou OpenAI)
- **Validação:** Zod (schemas de state e output)
- **Observabilidade (opcional):** LangSmith

---

## Agentes da solução

Cada agente vive em `src/agents/solution/<nome>/` com `schema.ts` (prompt + Zod + métricas) e `agent.ts` (nó do grafo).

| Agente | Responsabilidade | Modelo (tier) |
|--------|------------------|---------------|
| **Orquestrador** | Valida input, define plataformas, tom e brief | capable |
| **Pesquisador** | Contexto, insights e ângulos | efficient |
| **Estrategista** | Hooks, mensagem central e CTA | capable |
| **LinkedIn Writer** | Post profissional | efficient |
| **Twitter Writer** | Tweets / thread | efficient |
| **Instagram Writer** | Legenda + slides de carrossel | efficient |
| **Revisor** | Qualidade e brand safety | capable |
| **Formatador** | JSON final da API | efficient |

Cada execução gera **métricas** (`agentEvaluations`) e **relatórios** (`reports`) com o que foi feito, o que validar e pontos de atenção.

---

## Estrutura do projeto

```
src/
├── agents/
│   ├── solution/          # Agentes da pipeline (produto)
│   ├── baseAgent.ts       # Runner com structured output
│   ├── metrics.ts         # Scoring por critério
│   ├── reports.ts         # Relatórios por agente
│   └── registry.ts        # Catálogo de agentes
├── graph/
│   ├── content-pipeline/  # Grafo principal
│   └── graph.ts           # Grafo legado (demo uppercase/lowercase)
├── lib/
│   ├── llm.ts             # initChatModel + providers
│   ├── language.ts        # Idiomas suportados
│   └── jsonOutput.ts      # Parse JSON para Groq/Ollama
└── server.ts              # Endpoints HTTP

tests/
└── content-pipeline.e2e.test.ts
```

> A pasta `.cursor/` (regras e skills locais do editor) está no `.gitignore` e **não** é versionada.

---

## Como o LangChain é usado

1. **`initChatModel`** (`langchain/chat_models/universal`) — abstrai o provider (Groq, Ollama, OpenAI) sem acoplar o código a um único vendor.

2. **`StateGraph`** (`@langchain/langgraph`) — define o fluxo da pipeline com state tipado (`ContentPipelineStateSchema`). Cada nó recebe o state e retorna `Partial<State>`.

3. **Structured output** — cada agente define um schema Zod; em providers gratuitos (Groq/Ollama) o JSON é parseado manualmente com retry.

4. **LangSmith (opcional)** — tracing de execuções quando `LANGCHAIN_TRACING_V2=true`.

5. **LangGraph CLI** — grafo exposto em `langgraph.json` para desenvolvimento local:

```bash
npm run langgraph:serve
```

---

## Pré-requisitos

- Node.js 20+
- npm
- Chave de API (Groq recomendado — tier gratuito) **ou** Ollama instalado localmente

---

## Instalação

```bash
git clone <url-do-repositorio>
cd lagchain-projeto
npm install
cp .env.example .env
# Edite .env com sua GROQ_API_KEY (ou configure Ollama)
```

---

## Configuração (`.env`)

```env
LLM_PROVIDER=groq
GROQ_API_KEY=sua-chave-aqui
LLM_MODEL_CAPABLE=llama-3.3-70b-versatile
LLM_MODEL_EFFICIENT=llama-3.1-8b-instant
```

| Provider | Custo | Configuração |
|----------|-------|--------------|
| **Groq** (padrão) | Grátis | `GROQ_API_KEY` em [console.groq.com/keys](https://console.groq.com/keys) |
| **Ollama** | Grátis, local | `LLM_PROVIDER=ollama` + `ollama pull llama3.2` |
| **OpenAI** | Pago | `LLM_PROVIDER=openai` + `OPENAI_API_KEY` |

Sem API key configurada, a pipeline roda em **modo mock** (útil para testes).

---

## Executar

```bash
npm run dev
```

Servidor em `http://localhost:3000`.

---

## API

### `POST /content` — Pipeline de conteúdo

```bash
curl --location "http://localhost:3000/content" \
  --header "Content-Type: application/json" \
  --data "{
    \"topic\": \"LangGraph para iniciantes\",
    \"platforms\": [\"twitter\"],
    \"language\": \"portuguese\",
    \"compact\": true
  }"
```

> **Dica:** informe só a rede que precisa (`\"platforms\": [\"linkedin\"]`) para economizar tokens — a pipeline não gera conteúdo para redes omitidas.

| Campo | Obrigatório | Descrição |
|-------|-------------|-----------|
| `topic` | Sim | Tema do conteúdo (3–200 caracteres) |
| `platforms` | **Sim** | `linkedin`, `twitter`, `instagram` (1–3 redes). Só executa writers das redes escolhidas |
| `language` | Não | `english`, `portuguese`, `spanish` e aliases. Padrão: `portuguese` |
| `compact` | Não | `true` (padrão) — retorno enxuto sem `trace`/`reports`. `false` para resposta completa |

**Resposta (resumo):**

```json
{
  "topic": "...",
  "language": "portuguese",
  "platforms": ["linkedin", "twitter"],
  "posts": {
    "linkedin": { "text": "...", "hashtags": ["..."] },
    "twitter": { "tweets": ["..."], "hashtags": ["..."] }
  },
  "review": { "approved": true, "score": 0.85, "feedback": ["..."] },
  "trace": [{ "agent": "orchestrator", "reasoning": "...", "usedLlm": true }],
  "reports": { "orchestrator": { "done": [], "validation": [], "attention": [] } }
}
```

### `POST /chat` — Demo legada

Roteamento simples uppercase/lowercase (grafo introdutório do curso).

---

## Testes

```bash
npm test
```

Testes e2e em `tests/content-pipeline.e2e.test.ts` — passam sem API key (modo mock).

---

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor com hot-reload |
| `npm test` | Testes e2e |
| `npm run test:dev` | Testes com watch |
| `npm run langgraph:serve` | LangGraph Studio local |

---

## Licença

ISC
