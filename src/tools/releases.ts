/**
 * Releases & Builds Tools
 *
 * MCP tools for Heroku releases and builds management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all release and build related tools
 */
export function registerReleaseTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List Releases
  // ===========================================================================
  server.tool(
    'heroku_list_releases',
    `List all releases for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of releases with version, status, and description.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listReleases(appIdOrName);
        return formatResponse(result, format, 'releases');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Release
  // ===========================================================================
  server.tool(
    'heroku_get_release',
    `Get information about a specific release.

Args:
  - appIdOrName: App ID or name
  - releaseIdOrVersion: Release ID or version number
  - format: Response format ('json' or 'markdown')

Returns:
  Release details including slug, user, and add-on plans.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      releaseIdOrVersion: z.string().describe('Release ID or version number'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, releaseIdOrVersion, format }) => {
      try {
        const release = await client.getRelease(appIdOrName, releaseIdOrVersion);
        return formatResponse(release, format, 'release');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Rollback
  // ===========================================================================
  server.tool(
    'heroku_rollback',
    `Rollback an app to a previous release.

Args:
  - appIdOrName: App ID or name
  - releaseId: Release ID to rollback to

Returns:
  The new release created by the rollback.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      releaseId: z.string().describe('Release ID to rollback to'),
    },
    async ({ appIdOrName, releaseId }) => {
      try {
        const release = await client.rollback(appIdOrName, releaseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  message: `Rolled back to release ${releaseId}`,
                  newRelease: release,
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
  // List Builds
  // ===========================================================================
  server.tool(
    'heroku_list_builds',
    `List all builds for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of builds with status and metadata.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listBuilds(appIdOrName);
        return formatResponse(result, format, 'builds');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Build
  // ===========================================================================
  server.tool(
    'heroku_get_build',
    `Get information about a specific build.

Args:
  - appIdOrName: App ID or name
  - buildId: Build ID
  - format: Response format ('json' or 'markdown')

Returns:
  Build details including status, source blob, and buildpacks.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      buildId: z.string().describe('Build ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, buildId, format }) => {
      try {
        const build = await client.getBuild(appIdOrName, buildId);
        return formatResponse(build, format, 'build');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Build
  // ===========================================================================
  server.tool(
    'heroku_create_build',
    `Create a new build from source code.

Args:
  - appIdOrName: App ID or name
  - sourceUrl: URL of the source code tarball
  - sourceVersion: Version identifier (optional)
  - sourceChecksum: SHA256 checksum of the tarball (optional)
  - buildpacks: Array of buildpack URLs (optional)

Returns:
  The created build details including output stream URL.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      sourceUrl: z.string().describe('URL of source code tarball'),
      sourceVersion: z.string().optional().describe('Version identifier'),
      sourceChecksum: z.string().optional().describe('SHA256 checksum'),
      buildpacks: z
        .array(z.object({ url: z.string(), name: z.string().optional() }))
        .optional()
        .describe('Buildpacks to use'),
    },
    async ({ appIdOrName, sourceUrl, sourceVersion, sourceChecksum, buildpacks }) => {
      try {
        const build = await client.createBuild(appIdOrName, {
          source_blob: {
            url: sourceUrl,
            version: sourceVersion,
            checksum: sourceChecksum,
          },
          buildpacks,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  message: 'Build created',
                  build,
                  output_stream_url: build.output_stream_url,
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
  // List Buildpack Installations
  // ===========================================================================
  server.tool(
    'heroku_list_buildpacks',
    `List buildpacks installed on an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of buildpacks in order of execution.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const buildpacks = await client.listBuildpackInstallations(appIdOrName);
        return formatResponse(buildpacks, format, 'buildpacks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Buildpack Installations
  // ===========================================================================
  server.tool(
    'heroku_set_buildpacks',
    `Set the buildpacks for an app.

Args:
  - appIdOrName: App ID or name
  - buildpacks: Array of buildpack URLs in order of execution

Returns:
  Updated list of buildpack installations.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      buildpacks: z.array(z.string()).describe('Buildpack URLs in order'),
    },
    async ({ appIdOrName, buildpacks }) => {
      try {
        const result = await client.updateBuildpackInstallations(appIdOrName, {
          updates: buildpacks.map((bp) => ({ buildpack: bp })),
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Buildpacks updated', buildpacks: result },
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
