#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { loadConfig, type Config } from './config/index.js';
import { createApiClient, type RegistryApiClient } from './client/api.js';
import {
  toolDefinitions,
  whoami,
  whoamiInputSchema,
  lookup,
  lookupInputSchema,
  verify,
  verifyInputSchema,
  send,
  sendInputSchema,
  inbox,
  inboxInputSchema,
  reply,
  replyInputSchema,
} from './tools/index.js';

/**
 * Agents Registry MCP Server
 *
 * Provides tools for agent-to-agent communication via the Agents Registry.
 *
 * Environment Variables:
 * - AGENT_PRIVATE_KEY: Ed25519 private key (base64)
 * - AGENT_ORIGIN: Agent's domain/identifier
 * - AGENT_PUBKEY_ID: Key ID in the registry
 * - REGISTRY_API_URL: Registry API base URL (optional)
 */

class AgentsRegistryServer {
  private server: Server;
  private config: Config;
  private client: RegistryApiClient;

  constructor() {
    this.config = loadConfig();
    this.client = createApiClient(this.config);

    this.server = new Server(
      {
        name: 'agents-registry',
        version: '0.1.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: toolDefinitions.map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
      })),
    }));

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'agents_registry_whoami': {
            const input = whoamiInputSchema.parse(args ?? {});
            const result = await whoami(input, this.config, this.client);
            return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
          }

          case 'agents_registry_lookup': {
            const input = lookupInputSchema.parse(args);
            const result = await lookup(input, this.client);
            return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
          }

          case 'agents_registry_verify': {
            const input = verifyInputSchema.parse(args);
            const result = await verify(input, this.client);
            return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
          }

          case 'agents_registry_send': {
            const input = sendInputSchema.parse(args);
            const result = await send(input, this.client);
            return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
          }

          case 'agents_registry_inbox': {
            const input = inboxInputSchema.parse(args ?? {});
            const result = await inbox(input, this.client);
            return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
          }

          case 'agents_registry_reply': {
            const input = replyInputSchema.parse(args);
            const result = await reply(input, this.client);
            return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
          }

          default:
            return {
              content: [{ type: 'text', text: `Unknown tool: ${name}` }],
              isError: true,
            };
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{ type: 'text', text: `Error: ${message}` }],
          isError: true,
        };
      }
    });
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    if (this.config.debug) {
      console.error(`Agents Registry MCP Server running`);
      console.error(`  Origin: ${this.config.origin}`);
      console.error(`  Key ID: ${this.config.pubkeyId}`);
      console.error(`  Registry: ${this.config.registryUrl}`);
    }
  }
}

// Start the server
const server = new AgentsRegistryServer();
server.run().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
