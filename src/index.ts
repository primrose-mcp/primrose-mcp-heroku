/**
 * Heroku MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports both stateless (McpServer) and stateful (McpAgent) modes.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API keys) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Heroku-API-Key: Heroku API key for authentication
 *
 * Optional Headers:
 * - X-Heroku-Base-URL: Override the default Heroku API base URL
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createHerokuClient } from './client.js';
import {
  registerAddonTools,
  registerAppTools,
  registerCollaboratorTools,
  registerConfigTools,
  registerDomainTools,
  registerDynoTools,
  registerLogTools,
  registerPipelineTools,
  registerReleaseTools,
  registerSpaceTools,
  registerSslTools,
  registerTeamTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-heroku';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode (Option 2) instead.
 * The stateful McpAgent is better suited for single-tenant deployments where
 * credentials can be stored as wrangler secrets.
 *
 * @deprecated For multi-tenant support, use stateless mode with per-request credentials
 */
export class HerokuMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    // NOTE: Stateful mode requires credentials to be configured differently.
    // For multi-tenant, use the stateless endpoint at /mcp instead.
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Heroku-API-Key header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createHerokuClient(credentials);

  // Register all Heroku tools
  registerAppTools(server, client);
  registerDynoTools(server, client);
  registerConfigTools(server, client);
  registerAddonTools(server, client);
  registerDomainTools(server, client);
  registerReleaseTools(server, client);
  registerPipelineTools(server, client);
  registerTeamTools(server, client);
  registerCollaboratorTools(server, client);
  registerLogTools(server, client);
  registerSpaceTools(server, client);
  registerSslTools(server, client);

  // Test connection tool
  server.tool(
    'heroku_test_connection',
    'Test the connection to the Heroku API and verify credentials',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get account info tool
  server.tool(
    'heroku_get_account',
    'Get information about the authenticated Heroku account',
    {},
    async () => {
      try {
        const account = await client.getAccount();
        return {
          content: [{ type: 'text', text: JSON.stringify(account, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get account: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Option 1: Stateful MCP with McpAgent (requires Durable Objects)
    // ==========================================================================
    // Uncomment to use McpAgent for stateful sessions:
    //
    // if (url.pathname === '/sse' || url.pathname === '/mcp') {
    //   return HerokuMcpAgent.serveSSE('/sse').fetch(request, env, ctx);
    // }

    // ==========================================================================
    // Option 2: Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Heroku-API-Key'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Heroku MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass Heroku credentials via request headers',
          required_headers: {
            'X-Heroku-API-Key': 'Heroku API key for authentication',
          },
          optional_headers: {
            'X-Heroku-Base-URL': 'Override the default Heroku API base URL',
          },
        },
        tools: {
          apps: [
            'heroku_list_apps',
            'heroku_get_app',
            'heroku_create_app',
            'heroku_update_app',
            'heroku_delete_app',
            'heroku_list_team_apps',
            'heroku_list_app_features',
            'heroku_get_app_feature',
            'heroku_update_app_feature',
          ],
          dynos: [
            'heroku_list_dynos',
            'heroku_get_dyno',
            'heroku_run_command',
            'heroku_restart_dyno',
            'heroku_restart_all_dynos',
            'heroku_stop_dyno',
            'heroku_list_formation',
            'heroku_get_formation',
            'heroku_scale_dynos',
            'heroku_batch_scale_dynos',
          ],
          config: [
            'heroku_get_config_vars',
            'heroku_update_config_vars',
            'heroku_set_config_var',
            'heroku_delete_config_var',
          ],
          addons: [
            'heroku_list_addons',
            'heroku_list_app_addons',
            'heroku_get_addon',
            'heroku_create_addon',
            'heroku_update_addon',
            'heroku_delete_addon',
            'heroku_list_addon_attachments',
            'heroku_create_addon_attachment',
            'heroku_delete_addon_attachment',
            'heroku_list_addon_services',
            'heroku_get_addon_service',
          ],
          domains: [
            'heroku_list_domains',
            'heroku_get_domain',
            'heroku_create_domain',
            'heroku_delete_domain',
          ],
          releases: [
            'heroku_list_releases',
            'heroku_get_release',
            'heroku_rollback',
            'heroku_list_builds',
            'heroku_get_build',
            'heroku_create_build',
            'heroku_list_buildpacks',
            'heroku_set_buildpacks',
          ],
          pipelines: [
            'heroku_list_pipelines',
            'heroku_get_pipeline',
            'heroku_create_pipeline',
            'heroku_update_pipeline',
            'heroku_delete_pipeline',
            'heroku_list_pipeline_couplings',
            'heroku_couple_app_to_pipeline',
            'heroku_decouple_app_from_pipeline',
            'heroku_promote_pipeline',
          ],
          teams: [
            'heroku_list_teams',
            'heroku_get_team',
            'heroku_create_team',
            'heroku_update_team',
            'heroku_delete_team',
            'heroku_list_team_members',
            'heroku_add_team_member',
            'heroku_update_team_member',
            'heroku_remove_team_member',
            'heroku_list_team_invitations',
          ],
          collaborators: [
            'heroku_list_collaborators',
            'heroku_get_collaborator',
            'heroku_add_collaborator',
            'heroku_remove_collaborator',
          ],
          logs: [
            'heroku_get_logs',
            'heroku_list_log_drains',
            'heroku_get_log_drain',
            'heroku_create_log_drain',
            'heroku_delete_log_drain',
          ],
          spaces: [
            'heroku_list_spaces',
            'heroku_get_space',
            'heroku_create_space',
            'heroku_update_space',
            'heroku_delete_space',
            'heroku_list_regions',
            'heroku_get_region',
            'heroku_list_stacks',
            'heroku_get_stack',
            'heroku_list_dyno_sizes',
            'heroku_get_dyno_size',
          ],
          ssl: [
            'heroku_list_sni_endpoints',
            'heroku_get_sni_endpoint',
            'heroku_create_sni_endpoint',
            'heroku_update_sni_endpoint',
            'heroku_delete_sni_endpoint',
            'heroku_list_webhooks',
            'heroku_get_webhook',
            'heroku_create_webhook',
            'heroku_update_webhook',
            'heroku_delete_webhook',
          ],
          account: ['heroku_test_connection', 'heroku_get_account'],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
