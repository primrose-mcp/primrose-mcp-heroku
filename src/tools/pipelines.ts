/**
 * Pipeline Tools
 *
 * MCP tools for Heroku pipeline management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all pipeline-related tools
 */
export function registerPipelineTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List Pipelines
  // ===========================================================================
  server.tool(
    'heroku_list_pipelines',
    `List all pipelines.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of pipelines with their details.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listPipelines();
        return formatResponse(result, format, 'pipelines');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Pipeline
  // ===========================================================================
  server.tool(
    'heroku_get_pipeline',
    `Get information about a specific pipeline.

Args:
  - pipelineIdOrName: Pipeline ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Pipeline details.`,
    {
      pipelineIdOrName: z.string().describe('Pipeline ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ pipelineIdOrName, format }) => {
      try {
        const pipeline = await client.getPipeline(pipelineIdOrName);
        return formatResponse(pipeline, format, 'pipeline');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Pipeline
  // ===========================================================================
  server.tool(
    'heroku_create_pipeline',
    `Create a new pipeline.

Args:
  - name: Pipeline name
  - ownerId: Owner ID (user or team)
  - ownerType: Owner type ('user' or 'team')

Returns:
  The created pipeline details.`,
    {
      name: z.string().describe('Pipeline name'),
      ownerId: z.string().optional().describe('Owner ID'),
      ownerType: z.enum(['user', 'team']).optional().describe('Owner type'),
    },
    async ({ name, ownerId, ownerType }) => {
      try {
        const pipeline = await client.createPipeline({
          name,
          owner: ownerId && ownerType ? { id: ownerId, type: ownerType } : undefined,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Pipeline created', pipeline },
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
  // Update Pipeline
  // ===========================================================================
  server.tool(
    'heroku_update_pipeline',
    `Update a pipeline.

Args:
  - pipelineIdOrName: Pipeline ID or name
  - name: New pipeline name

Returns:
  Updated pipeline details.`,
    {
      pipelineIdOrName: z.string().describe('Pipeline ID or name'),
      name: z.string().describe('New pipeline name'),
    },
    async ({ pipelineIdOrName, name }) => {
      try {
        const pipeline = await client.updatePipeline(pipelineIdOrName, { name });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Pipeline updated', pipeline },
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
  // Delete Pipeline
  // ===========================================================================
  server.tool(
    'heroku_delete_pipeline',
    `Delete a pipeline.

Args:
  - pipelineIdOrName: Pipeline ID or name

Returns:
  Confirmation of deletion.`,
    {
      pipelineIdOrName: z.string().describe('Pipeline ID or name'),
    },
    async ({ pipelineIdOrName }) => {
      try {
        await client.deletePipeline(pipelineIdOrName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Pipeline ${pipelineIdOrName} deleted` },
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
  // List Pipeline Couplings
  // ===========================================================================
  server.tool(
    'heroku_list_pipeline_couplings',
    `List all apps coupled to a pipeline.

Args:
  - pipelineId: Pipeline ID
  - format: Response format ('json' or 'markdown')

Returns:
  List of pipeline couplings (apps and their stages).`,
    {
      pipelineId: z.string().describe('Pipeline ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ pipelineId, format }) => {
      try {
        const result = await client.listPipelineCouplings(pipelineId);
        return formatResponse(result, format, 'pipeline_couplings');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Pipeline Coupling
  // ===========================================================================
  server.tool(
    'heroku_couple_app_to_pipeline',
    `Couple an app to a pipeline stage.

Args:
  - pipelineId: Pipeline ID
  - app: App ID or name
  - stage: Pipeline stage ('review', 'development', 'staging', 'production')

Returns:
  The created coupling details.`,
    {
      pipelineId: z.string().describe('Pipeline ID'),
      app: z.string().describe('App ID or name'),
      stage: z
        .enum(['review', 'development', 'staging', 'production'])
        .describe('Pipeline stage'),
    },
    async ({ pipelineId, app, stage }) => {
      try {
        const coupling = await client.createPipelineCoupling(pipelineId, { app, stage });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `App ${app} coupled to ${stage}`, coupling },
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
  // Delete Pipeline Coupling
  // ===========================================================================
  server.tool(
    'heroku_decouple_app_from_pipeline',
    `Remove an app from a pipeline.

Args:
  - couplingId: Coupling ID

Returns:
  Confirmation of deletion.`,
    {
      couplingId: z.string().describe('Coupling ID'),
    },
    async ({ couplingId }) => {
      try {
        await client.deletePipelineCoupling(couplingId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Coupling ${couplingId} deleted` },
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
  // Promote Pipeline
  // ===========================================================================
  server.tool(
    'heroku_promote_pipeline',
    `Promote an app to the next stage in a pipeline.

Args:
  - pipelineId: Pipeline ID
  - sourceAppId: Source app ID to promote from
  - targetAppIds: Array of target app IDs to promote to

Returns:
  The promotion details.`,
    {
      pipelineId: z.string().describe('Pipeline ID'),
      sourceAppId: z.string().describe('Source app ID'),
      targetAppIds: z.array(z.string()).describe('Target app IDs'),
    },
    async ({ pipelineId, sourceAppId, targetAppIds }) => {
      try {
        const promotion = await client.createPipelinePromotion({
          pipeline: { id: pipelineId },
          source: { app: { id: sourceAppId } },
          targets: targetAppIds.map((id) => ({ app: { id } })),
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Pipeline promotion started', promotion },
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
