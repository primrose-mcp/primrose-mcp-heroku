/**
 * SSL/TLS & Webhook Tools
 *
 * MCP tools for Heroku SNI endpoints and webhooks.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register SSL/TLS and webhook tools
 */
export function registerSslTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List SNI Endpoints
  // ===========================================================================
  server.tool(
    'heroku_list_sni_endpoints',
    `List all SNI endpoints for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of SNI endpoints.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listSniEndpoints(appIdOrName);
        return formatResponse(result, format, 'sni_endpoints');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get SNI Endpoint
  // ===========================================================================
  server.tool(
    'heroku_get_sni_endpoint',
    `Get information about a specific SNI endpoint.

Args:
  - appIdOrName: App ID or name
  - sniEndpointIdOrName: SNI endpoint ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  SNI endpoint details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      sniEndpointIdOrName: z.string().describe('SNI endpoint ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, sniEndpointIdOrName, format }) => {
      try {
        const endpoint = await client.getSniEndpoint(appIdOrName, sniEndpointIdOrName);
        return formatResponse(endpoint, format, 'sni_endpoint');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create SNI Endpoint
  // ===========================================================================
  server.tool(
    'heroku_create_sni_endpoint',
    `Add an SSL certificate to an app.

Args:
  - appIdOrName: App ID or name
  - certificateChain: The certificate chain (PEM format)
  - privateKey: The private key (PEM format)

Returns:
  The created SNI endpoint details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      certificateChain: z.string().describe('Certificate chain (PEM)'),
      privateKey: z.string().describe('Private key (PEM)'),
    },
    async ({ appIdOrName, certificateChain, privateKey }) => {
      try {
        const endpoint = await client.createSniEndpoint(appIdOrName, {
          certificate_chain: certificateChain,
          private_key: privateKey,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'SNI endpoint created', endpoint },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update SNI Endpoint
  // ===========================================================================
  server.tool(
    'heroku_update_sni_endpoint',
    `Update an SNI endpoint with a new certificate.

Args:
  - appIdOrName: App ID or name
  - sniEndpointIdOrName: SNI endpoint ID or name
  - certificateChain: The new certificate chain (PEM format)
  - privateKey: The new private key (PEM format)

Returns:
  Updated SNI endpoint details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      sniEndpointIdOrName: z.string().describe('SNI endpoint ID or name'),
      certificateChain: z.string().describe('Certificate chain (PEM)'),
      privateKey: z.string().describe('Private key (PEM)'),
    },
    async ({ appIdOrName, sniEndpointIdOrName, certificateChain, privateKey }) => {
      try {
        const endpoint = await client.updateSniEndpoint(appIdOrName, sniEndpointIdOrName, {
          certificate_chain: certificateChain,
          private_key: privateKey,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'SNI endpoint updated', endpoint },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete SNI Endpoint
  // ===========================================================================
  server.tool(
    'heroku_delete_sni_endpoint',
    `Remove an SNI endpoint from an app.

Args:
  - appIdOrName: App ID or name
  - sniEndpointIdOrName: SNI endpoint ID or name

Returns:
  Confirmation of deletion.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      sniEndpointIdOrName: z.string().describe('SNI endpoint ID or name'),
    },
    async ({ appIdOrName, sniEndpointIdOrName }) => {
      try {
        await client.deleteSniEndpoint(appIdOrName, sniEndpointIdOrName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'SNI endpoint deleted' },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Webhooks
  // ===========================================================================
  server.tool(
    'heroku_list_webhooks',
    `List all webhooks for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of webhooks.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listWebhooks(appIdOrName);
        return formatResponse(result, format, 'webhooks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Webhook
  // ===========================================================================
  server.tool(
    'heroku_get_webhook',
    `Get information about a specific webhook.

Args:
  - appIdOrName: App ID or name
  - webhookId: Webhook ID
  - format: Response format ('json' or 'markdown')

Returns:
  Webhook details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      webhookId: z.string().describe('Webhook ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, webhookId, format }) => {
      try {
        const webhook = await client.getWebhook(appIdOrName, webhookId);
        return formatResponse(webhook, format, 'webhook');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Webhook
  // ===========================================================================
  server.tool(
    'heroku_create_webhook',
    `Create a webhook for an app.

Args:
  - appIdOrName: App ID or name
  - url: Webhook URL
  - include: Events to subscribe to (e.g., ['api:release', 'dyno'])
  - level: Notification level ('notify' or 'sync')
  - secret: Secret for webhook signature (optional)

Returns:
  The created webhook details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      url: z.string().describe('Webhook URL'),
      include: z.array(z.string()).describe('Events to subscribe to'),
      level: z.enum(['notify', 'sync']).describe('Notification level'),
      secret: z.string().optional().describe('Webhook secret'),
    },
    async ({ appIdOrName, url, include, level, secret }) => {
      try {
        const webhook = await client.createWebhook(appIdOrName, {
          url,
          include,
          level,
          secret,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Webhook created', webhook },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Webhook
  // ===========================================================================
  server.tool(
    'heroku_update_webhook',
    `Update a webhook.

Args:
  - appIdOrName: App ID or name
  - webhookId: Webhook ID
  - url: New webhook URL (optional)
  - include: New events to subscribe to (optional)
  - level: New notification level (optional)
  - secret: New webhook secret (optional)

Returns:
  Updated webhook details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      webhookId: z.string().describe('Webhook ID'),
      url: z.string().optional().describe('Webhook URL'),
      include: z.array(z.string()).optional().describe('Events to subscribe to'),
      level: z.enum(['notify', 'sync']).optional().describe('Notification level'),
      secret: z.string().optional().describe('Webhook secret'),
    },
    async ({ appIdOrName, webhookId, url, include, level, secret }) => {
      try {
        const webhook = await client.updateWebhook(appIdOrName, webhookId, {
          url,
          include,
          level,
          secret,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Webhook updated', webhook },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Webhook
  // ===========================================================================
  server.tool(
    'heroku_delete_webhook',
    `Delete a webhook.

Args:
  - appIdOrName: App ID or name
  - webhookId: Webhook ID

Returns:
  Confirmation of deletion.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      webhookId: z.string().describe('Webhook ID'),
    },
    async ({ appIdOrName, webhookId }) => {
      try {
        await client.deleteWebhook(appIdOrName, webhookId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Webhook deleted' },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
