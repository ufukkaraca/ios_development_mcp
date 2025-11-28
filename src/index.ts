import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { logger } from './server/utils/logger.js';

// Import handlers
import {
  getBestPractices,
  searchBestPractices,
} from './server/handlers/bestPractices.js';
import {
  getImplementation,
  searchImplementations,
} from './server/handlers/implementations.js';
import {
  discoverFrameworks,
  selectFramework,
  currentFramework,
  searchSymbols,
  getDocumentation,
} from './server/handlers/documentation.js';

interface Tool {
  name: string;
  description: string;
  inputSchema: z.ZodObject<any>;
  handler: (args: any) => Promise<any>;
}

const tools: Tool[] = [
  {
    name: 'discover_frameworks',
    description: 'Browse available Apple developer frameworks.',
    inputSchema: z.object({ query: z.string().optional() }),
    handler: discoverFrameworks,
  },
  {
    name: 'select_framework',
    description: 'Set the active framework context for subsequent searches.',
    inputSchema: z.object({ framework: z.string() }),
    handler: selectFramework,
  },
  {
    name: 'current_framework',
    description: 'Show the currently selected framework.',
    inputSchema: z.object({}),
    handler: currentFramework,
  },
  {
    name: 'search_symbols',
    description: 'Find APIs and symbols within the selected framework.',
    inputSchema: z.object({
      query: z.string(),
      maxResults: z.number().optional(),
    }),
    handler: searchSymbols,
  },
  {
    name: 'get_documentation',
    description: 'Retrieve detailed documentation for a specific API or symbol path.',
    inputSchema: z.object({ path: z.string() }),
    handler: getDocumentation,
  },
  {
    name: 'get_best_practices',
    description: 'Get iOS development best practices for a specific topic (e.g., architecture, networking).',
    inputSchema: z.object({ topic: z.string() }),
    handler: getBestPractices,
  },
  {
    name: 'search_best_practices',
    description: 'Search through all available best practices.',
    inputSchema: z.object({ query: z.string() }),
    handler: searchBestPractices,
  },
  {
    name: 'get_implementation',
    description: 'Get a ready-to-use code pattern for a common iOS development scenario (e.g., mvvm, combine-networking).',
    inputSchema: z.object({ pattern: z.string() }),
    handler: getImplementation,
  },
  {
    name: 'search_implementations',
    description: 'Search through all available implementation patterns.',
    inputSchema: z.object({ query: z.string() }),
    handler: searchImplementations,
  },
];

logger.info('Starting iOS Development MCP Server...');

const server = new Server(
  { name: 'ios-dev-mcp-server', version: '1.0.0' },
  {
    capabilities: {
      tools: {},
    },
    instructions: 'Welcome to the iOS Development MCP Server! Your assistant for Apple development.',
  }
);

// Handler for listing tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: tools.map(t => ({
      name: t.name,
      description: t.description,
      inputSchema: zodToJsonSchema(t.inputSchema),
    })),
  };
});

// Handler for calling tools
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const toolName = request.params.name;
  const tool = tools.find(t => t.name === toolName);

  if (!tool) {
    return {
      content: [{ type: 'text', text: `Error: Unknown tool '${toolName}'` }],
    };
  }

  try {
    const args = tool.inputSchema.parse(request.params.arguments || {});
    const result = await tool.handler(args);
    
    const resultContent = JSON.stringify(result, null, 2);

    return {
      content: [{ type: 'text', text: resultContent }],
      structuredContent: { result: result },
    };
  } catch (error) {
    logger.error(`Error calling tool ${toolName}:`, error);
    return {
      content: [{ type: 'text', text: `Error: Invalid arguments for tool '${toolName}'` }],
    };
  }
});


const transport = new StdioServerTransport();
server.connect(transport);


logger.info('Server is listening on stdio.');
