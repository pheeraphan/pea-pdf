# n8n Custom Node Development Guide

## 1. Project Setup with n8n Starter
Community and private nodes are built in TypeScript using `@n8n/node-cli` and `n8n-workflow`.

```bash
# Clone starter repository
git clone https://github.com/n8n-io/n8n-nodes-starter.git n8n-nodes-mycustom
cd n8n-nodes-mycustom
npm install
```

## 2. Node Architecture

### Node Directory Layout
```text
nodes/
  MyCustomNode/
    MyCustomNode.node.json       # Node category, codex, and display config
    MyCustomNode.node.ts         # Main logic & parameter definitions
credentials/
  MyCustomApi.credentials.ts   # Authentication credentials schema
```

### TypeScript Node Definition Skeleton
```typescript
import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';

export class MyCustomNode implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'My Custom Node',
    name: 'myCustomNode',
    icon: 'file:customIcon.svg',
    group: ['transform'],
    version: 1,
    description: 'Interacts with internal custom service',
    defaults: {
      name: 'My Custom Node',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'myCustomApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'User', value: 'user' },
          { name: 'Order', value: 'order' },
        ],
        default: 'user',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
          show: {
            resource: ['user'],
          },
        },
        options: [
          { name: 'Get', value: 'get', action: 'Get user details' },
          { name: 'Create', value: 'create', action: 'Create a user' },
        ],
        default: 'get',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];

    for (let i = 0; i < items.length; i++) {
      try {
        const resource = this.getNodeParameter('resource', i) as string;
        const operation = this.getNodeParameter('operation', i) as string;

        // Execute API call or custom logic
        returnData.push({
          json: {
            success: true,
            resource,
            operation,
            index: i,
          },
        });
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({ json: { error: (error as Error).message } });
          continue;
        }
        throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
      }
    }

    return [returnData];
  }
}
```

## 3. Local Testing & Linking
```bash
# Build the node
npm run build

# Link to local n8n installation
npm link
cd ~/.n8n/custom  # or $HOME/.n8n/custom
npm link n8n-nodes-mycustom
```
Restart your local n8n instance to see the node in the node panel.
