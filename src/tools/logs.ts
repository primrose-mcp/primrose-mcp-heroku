/**
 * Logs Tools
 *
 * MCP tools for Heroku log management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all log-related tools
 */
export function registerLogTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // Create Log Session
  // ===========================================================================
  server.tool(
    'heroku_get_logs',
    `Get a URL for streaming app logs.

Args:
  - appIdOrName: App ID or name
  - dyno: Filter logs by dyno name (e.g., 'web.1')
  - lines: Number of historical log lines to include (default: 100)
  - source: Filter by log source (e.g., 'app', 'heroku')
  - tail: Whether to stream new logs (default: false)

Returns:
  A log session with a URL for streaming logs via HTTP.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      dyno: z.string().optional().describe('Filter by dyno name'),
      lines: z.number().optional().describe('Number of historical lines'),
      source: z.string().optional().describe('Filter by source'),
      tail: z.boolean().optional().describe('Stream new logs'),
    },
    async ({ appIdOrName, dyno, lines, source, tail }) => {
      try {
        const session = await client.createLogSession(appIdOrName, {
          dyno,
          lines,
          source,
          tail,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  message: 'Log session created',
                  logplex_url: session.logplex_url,
                  session,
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
  // List Log Drains
  // ===========================================================================
  server.tool(
    'heroku_list_log_drains',
    `List all log drains for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of log drains with their URLs and tokens.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listLogDrains(appIdOrName);
        return formatResponse(result, format, 'log_drains');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Log Drain
  // ===========================================================================
  server.tool(
    'heroku_get_log_drain',
    `Get information about a specific log drain.

Args:
  - appIdOrName: App ID or name
  - logDrainIdOrUrl: Log drain ID or URL
  - format: Response format ('json' or 'markdown')

Returns:
  Log drain details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      logDrainIdOrUrl: z.string().describe('Log drain ID or URL'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, logDrainIdOrUrl, format }) => {
      try {
        const drain = await client.getLogDrain(appIdOrName, logDrainIdOrUrl);
        return formatResponse(drain, format, 'log_drain');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Log Drain
  // ===========================================================================
  server.tool(
    'heroku_create_log_drain',
    `Add a log drain to an app.

Args:
  - appIdOrName: App ID or name
  - url: Syslog URL for the drain (e.g., 'syslog://logs.example.com:514')

Returns:
  The created log drain details including token.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      url: z.string().describe('Syslog URL'),
    },
    async ({ appIdOrName, url }) => {
      try {
        const drain = await client.createLogDrain(appIdOrName, { url });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Log drain created', drain },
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
  // Delete Log Drain
  // ===========================================================================
  server.tool(
    'heroku_delete_log_drain',
    `Remove a log drain from an app.

Args:
  - appIdOrName: App ID or name
  - logDrainIdOrUrl: Log drain ID or URL to delete

Returns:
  Confirmation of deletion.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      logDrainIdOrUrl: z.string().describe('Log drain ID or URL'),
    },
    async ({ appIdOrName, logDrainIdOrUrl }) => {
      try {
        await client.deleteLogDrain(appIdOrName, logDrainIdOrUrl);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Log drain deleted` },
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
