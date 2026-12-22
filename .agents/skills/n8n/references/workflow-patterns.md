# n8n Workflow Patterns & Recipes

## 1. Webhook Intake and Synchronous Response

### Pattern: Webhook -> Processing -> Respond to Webhook
When building API endpoints with n8n:
1. **Webhook Node**:
   - `HTTP Method`: `POST`
   - `Response Mode`: `Using 'Respond to Webhook' Node`
2. **Respond to Webhook Node**:
   - Place this node at the point where you want to return HTTP status and body to the caller.
   - Set `Response Code` (e.g., 200, 201, 400).
   - Set `Response Body`: JSON or Custom Expression.

---

## 2. Looping and Batching Operations

### Pattern: Split In Batches (Batch Processing)
Used when calling rate-limited APIs (e.g., sending batches of 10 emails or updates):
1. **Split In Batches Node**:
   - `Batch Size`: e.g., `10`
2. **Action Node**: Call API using current batch items.
3. **Loop Connection**:
   - Connect the output of the action back to the input of `Split In Batches`.
   - `Split In Batches` outputs `Done` branch when all items have been exhausted.

---

## 3. Advanced Code Node Expressions

### Accessing Parent Items Across Nodes
```javascript
// Get all items from a previous node called 'Fetch Orders'
const orders = $('Fetch Orders').all();

// Filter orders where total > 1000
const highValueOrders = orders
  .map(item => item.json)
  .filter(order => order.totalAmount > 1000);

return highValueOrders.map(order => ({ json: order }));
```

### Binary Data Handling (e.g. Generating CSV or Handling Attachments)
```javascript
// Reading binary item data as string
const binaryData = $input.first().binary.data;
const base64Content = binaryData.data;
const textContent = Buffer.from(base64Content, 'base64').toString('utf-8');

return {
  json: {
    lineCount: textContent.split('\n').length
  }
};
```

---

## 4. AI Agent Configuration Patterns

### Autonomous Agent with Memory & Tools
- **Trigger**: `When Chat Message Received` or `Webhook`
- **AI Agent Node**:
  - `Prompt (System Message)`: Set role, task boundaries, and guidelines.
  - `Input`: `{{ $json.chatInput }}`
- **Sub-Nodes Connected**:
  - **Model**: `OpenAI Chat Model` (e.g. `gpt-4o`, temperature `0.2`)
  - **Memory**: `Window Buffer Memory` (Context window `5-10` messages, Session Key `{{ $json.sessionId }}`)
  - **Tool 1 (HTTP Request Tool)**: Look up customer database or trigger CRM actions.
  - **Tool 2 (Calculator Tool)**: For deterministic math operations.
