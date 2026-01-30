/**
 * Team Tools
 *
 * MCP tools for Heroku team management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { HerokuClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all team-related tools
 */
export function registerTeamTools(server: McpServer, client: HerokuClient): void {
  // ===========================================================================
  // List Teams
  // ===========================================================================
  server.tool(
    'heroku_list_teams',
    `List all teams the user belongs to.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of teams with their details.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listTeams();
        return formatResponse(result, format, 'teams');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Team
  // ===========================================================================
  server.tool(
    'heroku_get_team',
    `Get information about a specific team.

Args:
  - teamNameOrId: Team name or ID
  - format: Response format ('json' or 'markdown')

Returns:
  Team details.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ teamNameOrId, format }) => {
      try {
        const team = await client.getTeam(teamNameOrId);
        return formatResponse(team, format, 'team');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Team
  // ===========================================================================
  server.tool(
    'heroku_create_team',
    `Create a new team.

Args:
  - name: Team name

Returns:
  The created team details.`,
    {
      name: z.string().describe('Team name'),
    },
    async ({ name }) => {
      try {
        const team = await client.createTeam({ name });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Team created', team }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Team
  // ===========================================================================
  server.tool(
    'heroku_update_team',
    `Update a team.

Args:
  - teamNameOrId: Team name or ID
  - name: New team name
  - default: Set as default team

Returns:
  Updated team details.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
      name: z.string().optional().describe('New team name'),
      default: z.boolean().optional().describe('Set as default team'),
    },
    async ({ teamNameOrId, name, default: isDefault }) => {
      try {
        const team = await client.updateTeam(teamNameOrId, { name, default: isDefault });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Team updated', team }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Team
  // ===========================================================================
  server.tool(
    'heroku_delete_team',
    `Delete a team.

Args:
  - teamNameOrId: Team name or ID

Returns:
  Confirmation of deletion.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
    },
    async ({ teamNameOrId }) => {
      try {
        await client.deleteTeam(teamNameOrId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Team ${teamNameOrId} deleted` },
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
  // List Team Members
  // ===========================================================================
  server.tool(
    'heroku_list_team_members',
    `List all members of a team.

Args:
  - teamNameOrId: Team name or ID
  - format: Response format ('json' or 'markdown')

Returns:
  List of team members with their roles.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ teamNameOrId, format }) => {
      try {
        const result = await client.listTeamMembers(teamNameOrId);
        return formatResponse(result, format, 'team_members');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Team Member
  // ===========================================================================
  server.tool(
    'heroku_add_team_member',
    `Add a member to a team.

Args:
  - teamNameOrId: Team name or ID
  - email: Email address of the user to add
  - role: Role for the new member ('admin', 'member', 'viewer')

Returns:
  The added team member details.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
      email: z.string().describe('Email address'),
      role: z.enum(['admin', 'member', 'viewer']).describe('Member role'),
    },
    async ({ teamNameOrId, email, role }) => {
      try {
        const member = await client.createTeamMember(teamNameOrId, { email, role });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Member ${email} added`, member },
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
  // Update Team Member
  // ===========================================================================
  server.tool(
    'heroku_update_team_member',
    `Update a team member's role.

Args:
  - teamNameOrId: Team name or ID
  - memberEmailOrId: Member email or ID
  - role: New role ('admin', 'member', 'viewer')

Returns:
  Updated team member details.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
      memberEmailOrId: z.string().describe('Member email or ID'),
      role: z.enum(['admin', 'member', 'viewer']).describe('New role'),
    },
    async ({ teamNameOrId, memberEmailOrId, role }) => {
      try {
        const member = await client.updateTeamMember(teamNameOrId, memberEmailOrId, { role });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Member role updated to ${role}`, member },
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
  // Remove Team Member
  // ===========================================================================
  server.tool(
    'heroku_remove_team_member',
    `Remove a member from a team.

Args:
  - teamNameOrId: Team name or ID
  - memberEmailOrId: Member email or ID

Returns:
  Confirmation of removal.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
      memberEmailOrId: z.string().describe('Member email or ID'),
    },
    async ({ teamNameOrId, memberEmailOrId }) => {
      try {
        await client.deleteTeamMember(teamNameOrId, memberEmailOrId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Member ${memberEmailOrId} removed` },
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
  // List Team Invitations
  // ===========================================================================
  server.tool(
    'heroku_list_team_invitations',
    `List pending invitations for a team.

Args:
  - teamNameOrId: Team name or ID
  - format: Response format ('json' or 'markdown')

Returns:
  List of pending team invitations.`,
    {
      teamNameOrId: z.string().describe('Team name or ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ teamNameOrId, format }) => {
      try {
        const result = await client.listTeamInvitations(teamNameOrId);
        return formatResponse(result, format, 'team_invitations');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
