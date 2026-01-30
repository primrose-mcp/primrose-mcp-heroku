/**
 * Space & Infrastructure Tools
 *
 * MCP tools for Heroku Private Spaces, regions, stacks, and dyno sizes.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all space and infrastructure tools
 */
export function registerSpaceTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List Spaces
  // ===========================================================================
  server.tool(
    'heroku_list_spaces',
    `List all Private Spaces.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of Private Spaces.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listSpaces();
        return formatResponse(result, format, 'spaces');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Space
  // ===========================================================================
  server.tool(
    'heroku_get_space',
    `Get information about a Private Space.

Args:
  - spaceIdOrName: Space ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Space details.`,
    {
      spaceIdOrName: z.string().describe('Space ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ spaceIdOrName, format }) => {
      try {
        const space = await client.getSpace(spaceIdOrName);
        return formatResponse(space, format, 'space');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Space
  // ===========================================================================
  server.tool(
    'heroku_create_space',
    `Create a new Private Space.

Args:
  - name: Space name
  - team: Team to create the space in
  - region: Region for the space
  - cidr: CIDR block for the space (optional)
  - dataCidr: CIDR block for data services (optional)
  - shield: Enable Shield (optional)

Returns:
  The created space details.`,
    {
      name: z.string().describe('Space name'),
      team: z.string().describe('Team name or ID'),
      region: z.string().optional().describe('Region'),
      cidr: z.string().optional().describe('CIDR block'),
      dataCidr: z.string().optional().describe('Data services CIDR'),
      shield: z.boolean().optional().describe('Enable Shield'),
    },
    async ({ name, team, region, cidr, dataCidr, shield }) => {
      try {
        const space = await client.createSpace({
          name,
          team,
          region,
          cidr,
          data_cidr: dataCidr,
          shield,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Space created', space }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Space
  // ===========================================================================
  server.tool(
    'heroku_update_space',
    `Update a Private Space.

Args:
  - spaceIdOrName: Space ID or name
  - name: New space name

Returns:
  Updated space details.`,
    {
      spaceIdOrName: z.string().describe('Space ID or name'),
      name: z.string().describe('New space name'),
    },
    async ({ spaceIdOrName, name }) => {
      try {
        const space = await client.updateSpace(spaceIdOrName, { name });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Space updated', space }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Space
  // ===========================================================================
  server.tool(
    'heroku_delete_space',
    `Delete a Private Space.

Args:
  - spaceIdOrName: Space ID or name

Returns:
  Confirmation of deletion.`,
    {
      spaceIdOrName: z.string().describe('Space ID or name'),
    },
    async ({ spaceIdOrName }) => {
      try {
        await client.deleteSpace(spaceIdOrName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Space ${spaceIdOrName} deleted` },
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
  // List Regions
  // ===========================================================================
  server.tool(
    'heroku_list_regions',
    `List all available regions.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of regions.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listRegions();
        return formatResponse(result, format, 'regions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Region
  // ===========================================================================
  server.tool(
    'heroku_get_region',
    `Get information about a specific region.

Args:
  - regionIdOrName: Region ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Region details.`,
    {
      regionIdOrName: z.string().describe('Region ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ regionIdOrName, format }) => {
      try {
        const region = await client.getRegion(regionIdOrName);
        return formatResponse(region, format, 'region');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Stacks
  // ===========================================================================
  server.tool(
    'heroku_list_stacks',
    `List all available stacks.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of stacks.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listStacks();
        return formatResponse(result, format, 'stacks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Stack
  // ===========================================================================
  server.tool(
    'heroku_get_stack',
    `Get information about a specific stack.

Args:
  - stackIdOrName: Stack ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Stack details.`,
    {
      stackIdOrName: z.string().describe('Stack ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ stackIdOrName, format }) => {
      try {
        const stack = await client.getStack(stackIdOrName);
        return formatResponse(stack, format, 'stack');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Dyno Sizes
  // ===========================================================================
  server.tool(
    'heroku_list_dyno_sizes',
    `List all available dyno sizes.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of dyno sizes with their specs and pricing.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listDynoSizes();
        return formatResponse(result, format, 'dyno_sizes');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Dyno Size
  // ===========================================================================
  server.tool(
    'heroku_get_dyno_size',
    `Get information about a specific dyno size.

Args:
  - dynoSizeIdOrName: Dyno size ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Dyno size details.`,
    {
      dynoSizeIdOrName: z.string().describe('Dyno size ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dynoSizeIdOrName, format }) => {
      try {
        const size = await client.getDynoSize(dynoSizeIdOrName);
        return formatResponse(size, format, 'dyno_size');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
