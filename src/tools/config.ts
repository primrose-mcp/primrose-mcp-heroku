/**
 * Config Vars Tools
 *
 * MCP tools for Heroku config vars (environment variables) management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all config vars related tools
 */
export function registerConfigTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // Get Config Vars
  // ===========================================================================
  server.tool(
    'heroku_get_config_vars',
    `Get all config vars (environment variables) for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Object containing all config vars as key-value pairs.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const configVars = await client.getConfigVars(appIdOrName);
        return formatResponse(configVars, format, 'config_vars');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Config Vars
  // ===========================================================================
  server.tool(
    'heroku_update_config_vars',
    `Update config vars for an app. Set a value to null to delete a config var.

Args:
  - appIdOrName: App ID or name
  - vars: Object containing config vars to set or delete (null to delete)

Returns:
  Updated config vars object.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      vars: z.record(z.string(), z.string().nullable()).describe('Config vars to set (null to delete)'),
    },
    async ({ appIdOrName, vars }) => {
      try {
        const configVars = await client.updateConfigVars(appIdOrName, vars as Record<string, string | null>);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Config vars updated', configVars },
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
  // Set Config Var
  // ===========================================================================
  server.tool(
    'heroku_set_config_var',
    `Set a single config var for an app.

Args:
  - appIdOrName: App ID or name
  - key: Config var key
  - value: Config var value

Returns:
  Updated config vars object.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      key: z.string().describe('Config var key'),
      value: z.string().describe('Config var value'),
    },
    async ({ appIdOrName, key, value }) => {
      try {
        const configVars = await client.updateConfigVars(appIdOrName, { [key]: value });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Config var ${key} set`, configVars },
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
  // Delete Config Var
  // ===========================================================================
  server.tool(
    'heroku_delete_config_var',
    `Delete a config var from an app.

Args:
  - appIdOrName: App ID or name
  - key: Config var key to delete

Returns:
  Updated config vars object.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      key: z.string().describe('Config var key to delete'),
    },
    async ({ appIdOrName, key }) => {
      try {
        const configVars = await client.updateConfigVars(appIdOrName, { [key]: null });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Config var ${key} deleted`, configVars },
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
