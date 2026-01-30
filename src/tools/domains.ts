/**
 * Domain Tools
 *
 * MCP tools for Heroku domain management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all domain-related tools
 */
export function registerDomainTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List Domains
  // ===========================================================================
  server.tool(
    'heroku_list_domains',
    `List all domains for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of domains with their status and DNS targets.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listDomains(appIdOrName);
        return formatResponse(result, format, 'domains');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Domain
  // ===========================================================================
  server.tool(
    'heroku_get_domain',
    `Get information about a specific domain.

Args:
  - appIdOrName: App ID or name
  - domainIdOrHostname: Domain ID or hostname
  - format: Response format ('json' or 'markdown')

Returns:
  Domain details including status and DNS configuration.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      domainIdOrHostname: z.string().describe('Domain ID or hostname'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, domainIdOrHostname, format }) => {
      try {
        const domain = await client.getDomain(appIdOrName, domainIdOrHostname);
        return formatResponse(domain, format, 'domain');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Domain
  // ===========================================================================
  server.tool(
    'heroku_create_domain',
    `Add a custom domain to an app.

Args:
  - appIdOrName: App ID or name
  - hostname: The hostname to add (e.g., 'www.example.com')
  - sniEndpoint: SNI endpoint ID or name (optional, for SSL)

Returns:
  The created domain details including DNS target.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      hostname: z.string().describe('Hostname to add'),
      sniEndpoint: z.string().optional().describe('SNI endpoint for SSL'),
    },
    async ({ appIdOrName, hostname, sniEndpoint }) => {
      try {
        const domain = await client.createDomain(appIdOrName, {
          hostname,
          sni_endpoint: sniEndpoint,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  message: `Domain ${hostname} added`,
                  domain,
                  dns_target: domain.cname,
                },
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
  // Delete Domain
  // ===========================================================================
  server.tool(
    'heroku_delete_domain',
    `Remove a custom domain from an app.

Args:
  - appIdOrName: App ID or name
  - domainIdOrHostname: Domain ID or hostname to remove

Returns:
  Confirmation of deletion.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      domainIdOrHostname: z.string().describe('Domain ID or hostname to delete'),
    },
    async ({ appIdOrName, domainIdOrHostname }) => {
      try {
        await client.deleteDomain(appIdOrName, domainIdOrHostname);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Domain ${domainIdOrHostname} deleted` },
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
