/**
 * Collaborator Tools
 *
 * MCP tools for Heroku collaborator management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all collaborator-related tools
 */
export function registerCollaboratorTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List Collaborators
  // ===========================================================================
  server.tool(
    'heroku_list_collaborators',
    `List all collaborators on an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of collaborators with their details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listCollaborators(appIdOrName);
        return formatResponse(result, format, 'collaborators');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Collaborator
  // ===========================================================================
  server.tool(
    'heroku_get_collaborator',
    `Get information about a specific collaborator.

Args:
  - appIdOrName: App ID or name
  - collaboratorEmailOrId: Collaborator email or ID
  - format: Response format ('json' or 'markdown')

Returns:
  Collaborator details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      collaboratorEmailOrId: z.string().describe('Collaborator email or ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, collaboratorEmailOrId, format }) => {
      try {
        const collaborator = await client.getCollaborator(appIdOrName, collaboratorEmailOrId);
        return formatResponse(collaborator, format, 'collaborator');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Collaborator
  // ===========================================================================
  server.tool(
    'heroku_add_collaborator',
    `Add a collaborator to an app.

Args:
  - appIdOrName: App ID or name
  - user: Email address of the user to add
  - silent: Skip sending invitation email (optional)

Returns:
  The added collaborator details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      user: z.string().describe('Email address of user to add'),
      silent: z.boolean().optional().describe('Skip sending invitation email'),
    },
    async ({ appIdOrName, user, silent }) => {
      try {
        const collaborator = await client.createCollaborator(appIdOrName, { user, silent });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Collaborator ${user} added`, collaborator },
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
  // Remove Collaborator
  // ===========================================================================
  server.tool(
    'heroku_remove_collaborator',
    `Remove a collaborator from an app.

Args:
  - appIdOrName: App ID or name
  - collaboratorEmailOrId: Collaborator email or ID

Returns:
  Confirmation of removal.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      collaboratorEmailOrId: z.string().describe('Collaborator email or ID'),
    },
    async ({ appIdOrName, collaboratorEmailOrId }) => {
      try {
        await client.deleteCollaborator(appIdOrName, collaboratorEmailOrId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Collaborator ${collaboratorEmailOrId} removed` },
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
