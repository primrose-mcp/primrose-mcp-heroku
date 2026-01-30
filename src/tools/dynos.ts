/**
 * Dyno Tools
 *
 * MCP tools for Heroku dyno management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all dyno-related tools
 */
export function registerDynoTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List Dynos
  // ===========================================================================
  server.tool(
    'heroku_list_dynos',
    `List all dynos running for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of dynos with their state, type, size, and command.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listDynos(appIdOrName);
        return formatResponse(result, format, 'dynos');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Dyno
  // ===========================================================================
  server.tool(
    'heroku_get_dyno',
    `Get information about a specific dyno.

Args:
  - appIdOrName: App ID or name
  - dynoIdOrName: Dyno ID or name (e.g., 'web.1')
  - format: Response format ('json' or 'markdown')

Returns:
  Detailed dyno information.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      dynoIdOrName: z.string().describe('Dyno ID or name (e.g., web.1)'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, dynoIdOrName, format }) => {
      try {
        const dyno = await client.getDyno(appIdOrName, dynoIdOrName);
        return formatResponse(dyno, format, 'dyno');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Dyno (One-off)
  // ===========================================================================
  server.tool(
    'heroku_run_command',
    `Run a one-off command on a new dyno.

Args:
  - appIdOrName: App ID or name
  - command: Command to execute
  - size: Dyno size (e.g., 'basic', 'standard-1x', 'standard-2x')
  - timeToLive: Seconds before dyno is killed (max 86400)

Returns:
  The created dyno details including attach URL for streaming output.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      command: z.string().describe('Command to execute'),
      size: z.string().optional().describe('Dyno size'),
      timeToLive: z.number().optional().describe('Seconds before dyno is killed (max 86400)'),
    },
    async ({ appIdOrName, command, size, timeToLive }) => {
      try {
        const dyno = await client.createDyno(appIdOrName, {
          command,
          size,
          time_to_live: timeToLive,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'One-off dyno created', dyno },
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
  // Restart Dyno
  // ===========================================================================
  server.tool(
    'heroku_restart_dyno',
    `Restart a specific dyno.

Args:
  - appIdOrName: App ID or name
  - dynoIdOrName: Dyno ID or name to restart (e.g., 'web.1')

Returns:
  Confirmation of restart.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      dynoIdOrName: z.string().describe('Dyno ID or name to restart'),
    },
    async ({ appIdOrName, dynoIdOrName }) => {
      try {
        await client.restartDyno(appIdOrName, dynoIdOrName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Dyno ${dynoIdOrName} restarted` },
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
  // Restart All Dynos
  // ===========================================================================
  server.tool(
    'heroku_restart_all_dynos',
    `Restart all dynos for an app.

Args:
  - appIdOrName: App ID or name

Returns:
  Confirmation of restart.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
    },
    async ({ appIdOrName }) => {
      try {
        await client.restartAllDynos(appIdOrName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `All dynos for ${appIdOrName} restarted` },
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
  // Stop Dyno
  // ===========================================================================
  server.tool(
    'heroku_stop_dyno',
    `Stop a specific dyno.

Args:
  - appIdOrName: App ID or name
  - dynoIdOrName: Dyno ID or name to stop

Returns:
  Confirmation of stop.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      dynoIdOrName: z.string().describe('Dyno ID or name to stop'),
    },
    async ({ appIdOrName, dynoIdOrName }) => {
      try {
        await client.stopDyno(appIdOrName, dynoIdOrName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Dyno ${dynoIdOrName} stopped` },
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
  // List Formation (Process Types)
  // ===========================================================================
  server.tool(
    'heroku_list_formation',
    `List formation info (process types and their scaling) for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of process types with quantity and size.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const formations = await client.listFormation(appIdOrName);
        return formatResponse({ items: formations, count: formations.length, hasMore: false }, format, 'formations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Formation
  // ===========================================================================
  server.tool(
    'heroku_get_formation',
    `Get formation info for a specific process type.

Args:
  - appIdOrName: App ID or name
  - processType: Process type (e.g., 'web', 'worker')
  - format: Response format ('json' or 'markdown')

Returns:
  Formation details for the process type.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      processType: z.string().describe('Process type (e.g., web, worker)'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, processType, format }) => {
      try {
        const formation = await client.getFormation(appIdOrName, processType);
        return formatResponse(formation, format, 'formation');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Scale Dynos
  // ===========================================================================
  server.tool(
    'heroku_scale_dynos',
    `Scale dynos for a specific process type.

Args:
  - appIdOrName: App ID or name
  - processType: Process type to scale (e.g., 'web', 'worker')
  - quantity: Number of dynos to run
  - size: Dyno size (e.g., 'basic', 'standard-1x', 'standard-2x')

Returns:
  Updated formation details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      processType: z.string().describe('Process type (e.g., web, worker)'),
      quantity: z.number().optional().describe('Number of dynos'),
      size: z.string().optional().describe('Dyno size'),
    },
    async ({ appIdOrName, processType, quantity, size }) => {
      try {
        const formation = await client.updateFormation(appIdOrName, processType, {
          quantity,
          size,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  message: `Scaled ${processType} to ${formation.quantity} ${formation.size} dyno(s)`,
                  formation,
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
  // Batch Scale Dynos
  // ===========================================================================
  server.tool(
    'heroku_batch_scale_dynos',
    `Scale multiple process types at once.

Args:
  - appIdOrName: App ID or name
  - updates: Array of scaling updates, each with type, quantity, and/or size

Returns:
  Updated formation details for all process types.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      updates: z
        .array(
          z.object({
            type: z.string().describe('Process type'),
            quantity: z.number().optional().describe('Number of dynos'),
            size: z.string().optional().describe('Dyno size'),
          })
        )
        .describe('Array of scaling updates'),
    },
    async ({ appIdOrName, updates }) => {
      try {
        const formations = await client.batchUpdateFormation(appIdOrName, { updates });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Formation updated', formations },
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
