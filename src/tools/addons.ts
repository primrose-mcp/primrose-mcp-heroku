/**
 * Add-on Tools
 *
 * MCP tools for Heroku add-ons management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all add-on related tools
 */
export function registerAddonTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List All Add-ons
  // ===========================================================================
  server.tool(
    'heroku_list_addons',
    `List all add-ons accessible to the authenticated user.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of all add-ons.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listAddons();
        return formatResponse(result, format, 'addons');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List App Add-ons
  // ===========================================================================
  server.tool(
    'heroku_list_app_addons',
    `List all add-ons attached to a specific app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of add-ons for the app.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listAppAddons(appIdOrName);
        return formatResponse(result, format, 'addons');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Add-on
  // ===========================================================================
  server.tool(
    'heroku_get_addon',
    `Get detailed information about a specific add-on.

Args:
  - addonIdOrName: Add-on ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  Add-on details including plan, state, and config vars.`,
    {
      addonIdOrName: z.string().describe('Add-on ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ addonIdOrName, format }) => {
      try {
        const addon = await client.getAddon(addonIdOrName);
        return formatResponse(addon, format, 'addon');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Add-on
  // ===========================================================================
  server.tool(
    'heroku_create_addon',
    `Create a new add-on for an app.

Args:
  - appIdOrName: App ID or name
  - plan: Add-on plan (e.g., 'heroku-postgresql:essential-0')
  - name: Custom name for the add-on (optional)
  - attachmentName: Name for the attachment (optional)
  - config: Add-on configuration options (optional)

Returns:
  The created add-on details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      plan: z.string().describe('Add-on plan (e.g., heroku-postgresql:essential-0)'),
      name: z.string().optional().describe('Custom add-on name'),
      attachmentName: z.string().optional().describe('Attachment name'),
      config: z.record(z.string(), z.string()).optional().describe('Add-on config options'),
    },
    async ({ appIdOrName, plan, name, attachmentName, config }) => {
      try {
        const addon = await client.createAddon(appIdOrName, {
          plan,
          name,
          attachment: attachmentName ? { name: attachmentName } : undefined,
          config: config as Record<string, string> | undefined,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Add-on created', addon }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Add-on
  // ===========================================================================
  server.tool(
    'heroku_update_addon',
    `Update an add-on (typically to change plan).

Args:
  - appIdOrName: App ID or name
  - addonIdOrName: Add-on ID or name
  - plan: New add-on plan
  - name: New name for the add-on (optional)

Returns:
  Updated add-on details.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      addonIdOrName: z.string().describe('Add-on ID or name'),
      plan: z.string().describe('New add-on plan'),
      name: z.string().optional().describe('New add-on name'),
    },
    async ({ appIdOrName, addonIdOrName, plan, name }) => {
      try {
        const addon = await client.updateAddon(appIdOrName, addonIdOrName, { plan, name });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Add-on updated', addon }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Add-on
  // ===========================================================================
  server.tool(
    'heroku_delete_addon',
    `Delete an add-on from an app.

Args:
  - appIdOrName: App ID or name
  - addonIdOrName: Add-on ID or name to delete

Returns:
  Confirmation of deletion.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      addonIdOrName: z.string().describe('Add-on ID or name to delete'),
    },
    async ({ appIdOrName, addonIdOrName }) => {
      try {
        const addon = await client.deleteAddon(appIdOrName, addonIdOrName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Add-on ${addonIdOrName} deleted`, addon },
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
  // List Add-on Attachments
  // ===========================================================================
  server.tool(
    'heroku_list_addon_attachments',
    `List all add-on attachments for an app.

Args:
  - appIdOrName: App ID or name
  - format: Response format ('json' or 'markdown')

Returns:
  List of add-on attachments.`,
    {
      appIdOrName: z.string().describe('App ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ appIdOrName, format }) => {
      try {
        const result = await client.listAppAddonAttachments(appIdOrName);
        return formatResponse(result, format, 'addon_attachments');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Add-on Attachment
  // ===========================================================================
  server.tool(
    'heroku_create_addon_attachment',
    `Attach an existing add-on to another app.

Args:
  - addon: Add-on ID or name to attach
  - app: App ID or name to attach to
  - name: Name for the attachment (optional)
  - namespace: Namespace for the attachment (optional)

Returns:
  The created attachment details.`,
    {
      addon: z.string().describe('Add-on ID or name'),
      app: z.string().describe('App ID or name to attach to'),
      name: z.string().optional().describe('Attachment name'),
      namespace: z.string().optional().describe('Attachment namespace'),
    },
    async ({ addon, app, name, namespace }) => {
      try {
        const attachment = await client.createAddonAttachment({
          addon,
          app,
          name,
          namespace,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Add-on attachment created', attachment },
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
  // Delete Add-on Attachment
  // ===========================================================================
  server.tool(
    'heroku_delete_addon_attachment',
    `Remove an add-on attachment.

Args:
  - attachmentId: Attachment ID to delete

Returns:
  Confirmation of deletion.`,
    {
      attachmentId: z.string().describe('Attachment ID'),
    },
    async ({ attachmentId }) => {
      try {
        await client.deleteAddonAttachment(attachmentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Attachment ${attachmentId} deleted` },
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
  // List Add-on Services
  // ===========================================================================
  server.tool(
    'heroku_list_addon_services',
    `List all available add-on services.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of available add-on services.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listAddonServices();
        return formatResponse(result, format, 'addon_services');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Add-on Service
  // ===========================================================================
  server.tool(
    'heroku_get_addon_service',
    `Get information about a specific add-on service.

Args:
  - serviceIdOrName: Service ID or name (e.g., 'heroku-postgresql')
  - format: Response format ('json' or 'markdown')

Returns:
  Add-on service details.`,
    {
      serviceIdOrName: z.string().describe('Service ID or name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ serviceIdOrName, format }) => {
      try {
        const service = await client.getAddonService(serviceIdOrName);
        return formatResponse(service, format, 'addon_service');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
