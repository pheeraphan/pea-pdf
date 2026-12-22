# n8n REST API and CLI Reference

## 1. n8n Public REST API

The n8n public API enables programmatic workflow and execution management.
Generate an API Key in **Settings > n8n API**.

### Base URL & Header
```http
X-N8N-API-KEY: your_api_key_here
Content-Type: application/json
```

### Essential Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/workflows` | List workflows (supports pagination `cursor`) |
| `POST` | `/api/v1/workflows` | Create a new workflow from JSON payload |
| `GET` | `/api/v1/workflows/{id}` | Retrieve workflow definition |
| `PUT` | `/api/v1/workflows/{id}` | Update workflow JSON |
| `POST` | `/api/v1/workflows/{id}/activate` | Activate a workflow |
| `POST` | `/api/v1/workflows/{id}/deactivate` | Deactivate a workflow |
| `GET` | `/api/v1/executions` | List workflow execution history |
| `GET` | `/api/v1/executions/{id}` | Get execution result and node run data |

---

## 2. n8n CLI Commands

When running n8n locally or inside a Docker container:

### Exporting Workflows
```bash
# Export all workflows to a folder
n8n export:workflow --all --output=./workflows/

# Export single workflow by ID
n8n export:workflow --id=1 --output=./workflows/workflow-1.json

# Export credentials (encrypted or decrypted)
n8n export:credentials --all --output=./credentials.json
```

### Importing Workflows
```bash
# Import workflows from a directory
n8n import:workflow --input=./workflows/

# Import single file
n8n import:workflow --input=./workflows/workflow-1.json
```

### Manual Workflow Execution via CLI
```bash
# Execute workflow by ID
n8n execute --id=1

# Execute workflow from JSON file
n8n execute --file=./workflows/workflow-1.json
```
