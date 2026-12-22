---
name: n8n
description: >-
  Use this skill when designing, building, deploying, debugging, or integrating
  n8n workflows, AI agent pipelines, custom nodes, self-hosted Docker deployments,
  and n8n REST API or CLI automation.
---

# n8n Workflow Automation & AI Agent Orchestration

[n8n](https://github.com/n8n-io/n8n) is an extensible, fair-code workflow automation and AI agent orchestration platform. It connects 400+ services via visual node-based workflows, custom code (JavaScript/Python), and LangChain-powered AI nodes.

---

## 1. Core Architecture & Concepts

### 1.1 Data Flow Model
- **Item Arrays**: All data passed between nodes is an array of objects:
  ```json
  [
    {
      "json": { "id": 1, "name": "example" },
      "binary": { "data": { "data": "base64...", "mimeType": "application/pdf" } }
    }
  ]
  ```
- **Looping & Pairing**: If a node receives multiple items, it typically processes each item individually unless configured as "Run Once for All Items" or aggregated.
- **Expressions**: Access data from previous nodes:
  - Current item: `{{ $json.fieldName }}`
  - Specific node, same item index: `{{ $('NodeName').item.json.fieldName }}`
  - All items from a node: `{{ $('NodeName').all() }}`
  - First item: `{{ $('NodeName').first().json.fieldName }}`
  - Workflow execution metadata: `{{ $execution.id }}`, `{{ $now }}`, `{{ $env.MY_VAR }}`

### 1.2 Node Classifications
1. **Trigger Nodes**: Start the workflow (e.g., Webhook, Schedule/Cron, Telegram, GitHub, Email Read).
2. **Action / App Nodes**: Perform operations in external services (Slack, Notion, Google Sheets, Postgres, HTTP Request).
3. **Core / Logic Nodes**:
   - `Code`: Run JavaScript or Python (Python runs via Pyodide or external runner).
   - `If` / `Switch`: Branching logic.
   - `Filter` / `Sort` / `Limit` / `Aggregate`: Data manipulation.
   - `Split In Batches` / `Loop Over Items`: Chunking and rate-limiting.
4. **AI & LangChain Nodes**:
   - `AI Agent`: Autonomous agent with reasoning loops (Tools Agent, Plan-and-Solve).
   - `Chat Model`: OpenAI, Anthropic, Ollama, Mistral, Azure OpenAI.
   - `Tools`: HTTP Request Tool, Custom Code Tool, Vector Store Tool, Calculator.
   - `Memory`: Window Buffer Memory, Postgres Chat Memory, Redis Chat Memory.
   - `Vector Store / Embeddings`: Pinecone, Qdrant, Supabase, Weaviate, pgvector.

---

## 2. Deployment & Self-Hosting

### 2.1 Quick Start (Testing)
```bash
# Instant launch with npx
npx n8n

# Quick Docker run
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

### 2.2 Production Docker Compose Setup
For reliable self-hosting with PostgreSQL and automated webhook tunnels:
- See detailed template in [references/docker-compose.yml](./references/docker-compose.yml).
- Key environment variables:
  - `N8N_HOST`: Public domain or IP.
  - `N8N_PORT`: Internal port (default: 5678).
  - `N8N_PROTOCOL`: `https` (production) or `http`.
  - `WEBHOOK_URL`: Full base public URL for webhooks (e.g. `https://n8n.yourdomain.com/`).
  - `N8N_ENCRYPTION_KEY`: Secret string used to encrypt stored credentials in the DB.
  - `DB_TYPE`: `postgresdb`.
  - `EXECUTIONS_DATA_PRUNE`: `true` (prevent DB bloat).
  - `EXECUTIONS_DATA_MAX_AGE`: `168` (hours to keep execution history).

---

## 3. Workflow Design & Best Practices

### 3.1 Error Handling Strategies
1. **Error Trigger Node**:
   - Create a dedicated "Error Handler" workflow.
   - In any workflow's settings, set **Error Workflow** to this handler.
   - The error workflow receives `{{ $json.execution.error }}`, `{{ $json.workflow.id }}`, and node error details.
2. **Node-Level Error Handling**:
   - Enable `Continue On Fail` on individual nodes to prevent workflow crashes.
   - Check `{{ $json.error }}` in an `If` node to branch gracefully.
3. **Retries on Failure**:
   - Enable `Retry on Fail` with max tries and wait between retries for unstable network APIs.

### 3.2 Code Node Snippets
- **JavaScript (Run Once for Each Item)**:
  ```javascript
  return {
    transformedField: $json.rawField.trim().toUpperCase(),
    timestamp: new Date().toISOString()
  };
  ```
- **JavaScript (Run Once for All Items)**:
  ```javascript
  const items = $input.all();
  return items.map(item => ({
    json: {
      ...item.json,
      processed: true
    }
  }));
  ```

---

## 4. AI Agent Workflow Patterns

1. **Autonomous Tool-Calling Agent**:
   - Connect `Chat Trigger` -> `AI Agent` node.
   - Attach a model (e.g., `OpenAI Chat Model` with `gpt-4o`).
   - Attach `Memory` (e.g., `Window Buffer Memory` or `Postgres Chat Memory`).
   - Attach `Tools` (e.g., `Custom Tool` with an HTTP request or Code logic).
2. **RAG (Retrieval Augmented Generation)**:
   - Intake: Read document -> Text Splitter -> Generate Embeddings -> Store in Vector Store.
   - Query: User message -> Vector Store Retriever Tool -> AI Agent -> Formatted Response.

---

## 5. References & Tooling

- [Production Docker Compose Configuration](./references/docker-compose.yml)
- [Workflow Patterns & JSON Recipes](./references/workflow-patterns.md)
- [Custom Node Development Guide](./references/custom-node-dev.md)
- [n8n REST API & CLI Guide](./references/api-and-cli.md)
