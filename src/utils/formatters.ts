/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  Addon,
  App,
  Build,
  Collaborator,
  Domain,
  Dyno,
  Formation,
  LogDrain,
  PaginatedResponse,
  Pipeline,
  PipelineCoupling,
  Release,
  ResponseFormat,
  Team,
  TeamMember,
} from '../types/entities.js';
import { HerokuApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof HerokuApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  if (data.total !== undefined) {
    lines.push(`**Total:** ${data.total} | **Showing:** ${data.count}`);
  } else {
    lines.push(`**Showing:** ${data.count}`);
  }

  if (data.hasMore) {
    lines.push(`**More available:** Yes`);
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'apps':
      lines.push(formatAppsTable(data.items as App[]));
      break;
    case 'dynos':
      lines.push(formatDynosTable(data.items as Dyno[]));
      break;
    case 'formations':
      lines.push(formatFormationsTable(data.items as Formation[]));
      break;
    case 'releases':
      lines.push(formatReleasesTable(data.items as Release[]));
      break;
    case 'builds':
      lines.push(formatBuildsTable(data.items as Build[]));
      break;
    case 'addons':
      lines.push(formatAddonsTable(data.items as Addon[]));
      break;
    case 'domains':
      lines.push(formatDomainsTable(data.items as Domain[]));
      break;
    case 'collaborators':
      lines.push(formatCollaboratorsTable(data.items as Collaborator[]));
      break;
    case 'log_drains':
      lines.push(formatLogDrainsTable(data.items as LogDrain[]));
      break;
    case 'pipelines':
      lines.push(formatPipelinesTable(data.items as Pipeline[]));
      break;
    case 'pipeline_couplings':
      lines.push(formatPipelineCouplingsTable(data.items as PipelineCoupling[]));
      break;
    case 'teams':
      lines.push(formatTeamsTable(data.items as Team[]));
      break;
    case 'team_members':
      lines.push(formatTeamMembersTable(data.items as TeamMember[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format apps as Markdown table
 */
function formatAppsTable(apps: App[]): string {
  const lines: string[] = [];
  lines.push('| Name | ID | Region | Stack | Web URL |');
  lines.push('|---|---|---|---|---|');

  for (const app of apps) {
    lines.push(
      `| ${app.name} | ${app.id} | ${app.region?.name || '-'} | ${app.stack?.name || '-'} | ${app.web_url || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format dynos as Markdown table
 */
function formatDynosTable(dynos: Dyno[]): string {
  const lines: string[] = [];
  lines.push('| Name | Type | State | Size | Command |');
  lines.push('|---|---|---|---|---|');

  for (const dyno of dynos) {
    const command = dyno.command.length > 40 ? `${dyno.command.substring(0, 40)}...` : dyno.command;
    lines.push(`| ${dyno.name} | ${dyno.type} | ${dyno.state} | ${dyno.size} | ${command} |`);
  }

  return lines.join('\n');
}

/**
 * Format formations as Markdown table
 */
function formatFormationsTable(formations: Formation[]): string {
  const lines: string[] = [];
  lines.push('| Type | Quantity | Size | Command |');
  lines.push('|---|---|---|---|');

  for (const f of formations) {
    const command = f.command
      ? f.command.length > 40
        ? `${f.command.substring(0, 40)}...`
        : f.command
      : '-';
    lines.push(`| ${f.type} | ${f.quantity} | ${f.size} | ${command} |`);
  }

  return lines.join('\n');
}

/**
 * Format releases as Markdown table
 */
function formatReleasesTable(releases: Release[]): string {
  const lines: string[] = [];
  lines.push('| Version | Status | Description | Created |');
  lines.push('|---|---|---|---|');

  for (const r of releases) {
    const desc = r.description
      ? r.description.length > 40
        ? `${r.description.substring(0, 40)}...`
        : r.description
      : '-';
    lines.push(`| v${r.version} | ${r.status} | ${desc} | ${r.created_at} |`);
  }

  return lines.join('\n');
}

/**
 * Format builds as Markdown table
 */
function formatBuildsTable(builds: Build[]): string {
  const lines: string[] = [];
  lines.push('| ID | Status | Created | User |');
  lines.push('|---|---|---|---|');

  for (const b of builds) {
    lines.push(`| ${b.id} | ${b.status} | ${b.created_at} | ${b.user?.email || '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format addons as Markdown table
 */
function formatAddonsTable(addons: Addon[]): string {
  const lines: string[] = [];
  lines.push('| Name | Service | Plan | State |');
  lines.push('|---|---|---|---|');

  for (const a of addons) {
    lines.push(
      `| ${a.name} | ${a.addon_service?.name || '-'} | ${a.plan?.name || '-'} | ${a.state} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format domains as Markdown table
 */
function formatDomainsTable(domains: Domain[]): string {
  const lines: string[] = [];
  lines.push('| Hostname | Kind | Status | CNAME |');
  lines.push('|---|---|---|---|');

  for (const d of domains) {
    lines.push(`| ${d.hostname} | ${d.kind} | ${d.status} | ${d.cname || '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format collaborators as Markdown table
 */
function formatCollaboratorsTable(collaborators: Collaborator[]): string {
  const lines: string[] = [];
  lines.push('| Email | Role | Created |');
  lines.push('|---|---|---|');

  for (const c of collaborators) {
    lines.push(`| ${c.user?.email || '-'} | ${c.role || '-'} | ${c.created_at} |`);
  }

  return lines.join('\n');
}

/**
 * Format log drains as Markdown table
 */
function formatLogDrainsTable(drains: LogDrain[]): string {
  const lines: string[] = [];
  lines.push('| ID | URL | Token | Created |');
  lines.push('|---|---|---|---|');

  for (const d of drains) {
    const url = d.url.length > 40 ? `${d.url.substring(0, 40)}...` : d.url;
    lines.push(`| ${d.id} | ${url} | ${d.token} | ${d.created_at} |`);
  }

  return lines.join('\n');
}

/**
 * Format pipelines as Markdown table
 */
function formatPipelinesTable(pipelines: Pipeline[]): string {
  const lines: string[] = [];
  lines.push('| Name | ID | Owner | Created |');
  lines.push('|---|---|---|---|');

  for (const p of pipelines) {
    lines.push(`| ${p.name} | ${p.id} | ${p.owner?.type || '-'} | ${p.created_at} |`);
  }

  return lines.join('\n');
}

/**
 * Format pipeline couplings as Markdown table
 */
function formatPipelineCouplingsTable(couplings: PipelineCoupling[]): string {
  const lines: string[] = [];
  lines.push('| App | Stage | Pipeline | Created |');
  lines.push('|---|---|---|---|');

  for (const c of couplings) {
    lines.push(
      `| ${c.app?.name || '-'} | ${c.stage} | ${c.pipeline?.name || '-'} | ${c.created_at} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format teams as Markdown table
 */
function formatTeamsTable(teams: Team[]): string {
  const lines: string[] = [];
  lines.push('| Name | ID | Type | Role | Default |');
  lines.push('|---|---|---|---|---|');

  for (const t of teams) {
    lines.push(`| ${t.name} | ${t.id} | ${t.type} | ${t.role || '-'} | ${t.default ? 'Yes' : 'No'} |`);
  }

  return lines.join('\n');
}

/**
 * Format team members as Markdown table
 */
function formatTeamMembersTable(members: TeamMember[]): string {
  const lines: string[] = [];
  lines.push('| Email | Role | 2FA | Federated |');
  lines.push('|---|---|---|---|');

  for (const m of members) {
    lines.push(
      `| ${m.email} | ${m.role} | ${m.two_factor_authentication ? 'Yes' : 'No'} | ${m.federated ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  if (entityType === 'pipelines') {
    return formatPipelinesTable(data as Pipeline[]);
  }
  return formatGenericTable(data);
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (snake_case to Title Case)
 */
function formatKey(key: string): string {
  return key
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
