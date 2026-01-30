/**
 * App Tools
 *
 * MCP tools for Heroku app management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all app-related tools
 */
export function registerAppTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List Apps
  // ===========================================================================
  server.tool(
    'heroku_list_apps',
    `List all Heroku apps accessible to the authenticated user.

Returns a paginated list of apps with their details including name, region, stack, and URLs.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of apps with their configurations.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const result = await client.listApps();
        return formatResponse(result, format, 'apps');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get App
  // ===========================================================================
  server.tool(
    'heroku_get_app',
    `Get detailed information about a specific Heroku app.

Args:
  - appIdOrName: The app ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Detailed app information including configuration, URLs, and metadata.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const app = await client.getApp(appIdOrName);
        return formatResponse(app, format, 'app');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create App
  // ===========================================================================
  server.tool(
    'heroku_create_app',
    `Create a new Heroku app.

Args:
  - name: Unique name for the app (optional, Heroku generates one if not provided)
  - region: Region to create the app in (e.g., 'us', 'eu')
  - stack: Stack to use (e.g., 'heroku-22', 'heroku-24')
  - team: Team to create the app in (optional)

Returns:
  The created app details.`,
    {
      name: z.string().optional().describe('Unique app name (auto-generated if not provided)'),
      region: z.string().optional().describe('Region (e.g., us, eu)'),
      stack: z.string().optional().describe('Stack (e.g., heroku-22, heroku-24)'),
      team: z.string().optional().describe('Team name or ID'),
    },
    async (input) => {
      try {
        const app = await client.createApp(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'App created', app }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update App
  // ===========================================================================
  server.tool(
    'heroku_update_app',
    `Update an existing Heroku app.

Args:
  - appIdOrName: App ID or name to update
  - name: New name for the app
  - maintenance: Enable/disable maintenance mode
  - build_stack: Change the build stack

Returns:
  The updated app details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      name: z.string().optional().describe('New app name'),
      maintenance: z.boolean().optional().describe('Enable maintenance mode'),
      build_stack: z.string().optional().describe('Build stack'),
    },
    async ({ appIdOrName, ...input }) => {
      try {
        const app = await client.updateApp(appIdOrName, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'App updated', app }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete App
  // ===========================================================================
  server.tool(
    'heroku_delete_app',
    `Delete a Heroku app. This action is irreversible.

Args:
  - appIdOrName: App ID or name to delete

Returns:
  Confirmation of deletion.`,
    {
      appIdOrName: z.string().describe('App ID or name to delete'),
    },
    async ({ appIdOrName }) => {
      try {
        await client.deleteApp(appIdOrName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `App ${appIdOrName} deleted` },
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
  // List Team Apps
  // ===========================================================================
  server.tool(
    'heroku_list_team_apps',
    `List all apps belonging to a specific team.

Args:
  - teamNameOrId: Team name or ID
  - format: Response format ('json' or 'markdown')

Returns:
  List of apps in the team.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ teamNameOrId, format }) => {
      try {
        const result = await client.listTeamApps(teamNameOrId);
        return formatResponse(result, format, 'apps');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List App Features
  // ===========================================================================
  server.tool(
    'heroku_list_app_features',
    `List all features (labs) available for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of app features with their enabled status.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const features = await client.listAppFeatures(appIdOrName);
        return formatResponse(features, format, 'app_features');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get App Feature
  // ===========================================================================
  server.tool(
    'heroku_get_app_feature',
    `Get information about a specific app feature.

Args:
  - appIdOrName: App ID or name
  - featureIdOrName: Feature ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Feature details including enabled status.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      featureIdOrName: z.string().describe('Feature ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, featureIdOrName, format }) => {
      try {
        const feature = await client.getAppFeature(appIdOrName, featureIdOrName);
        return formatResponse(feature, format, 'app_feature');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update App Feature
  // ===========================================================================
  server.tool(
    'heroku_update_app_feature',
    `Enable or disable an app feature.

Args:
  - appIdOrName: App ID or name
  - featureIdOrName: Feature ID or name
  - enabled: Whether to enable or disable the feature

Returns:
  Updated feature details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      featureIdOrName: z.string().describe('Feature ID or name'),
      enabled: z.boolean().describe('Enable or disable the feature'),
    },
    async ({ appIdOrName, featureIdOrName, enabled }) => {
      try {
        const feature = await client.updateAppFeature(appIdOrName, featureIdOrName, { enabled });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  message: `Feature ${featureIdOrName} ${enabled ? 'enabled' : 'disabled'}`,
                  feature,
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
}
