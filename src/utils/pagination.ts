/**
 * Pagination Utilities
 *
 * Helpers for handling pagination in Heroku API responses.
 * Heroku uses Range headers for pagination.
 */

import type { PaginatedResponse, PaginationParams } from '../types/entities.js';

/**
 * Default pagination settings
 * Heroku default max is 200 items per request
 */
export const PAGINATION_DEFAULTS = {
  limit: 200,
  maxLimit: 1000,
} as const;

/**
 * Normalize pagination parameters
 */
export function normalizePaginationParams(
  params?: PaginationParams,
  maxLimit = PAGINATION_DEFAULTS.maxLimit
): Required<Pick<PaginationParams, 'limit'>> & Omit<PaginationParams, 'limit'> {
  return {
    limit: Math.min(params?.limit || PAGINATION_DEFAULTS.limit, maxLimit),
    range: params?.range,
  };
}

/**
 * Create an empty paginated response
 */
export function emptyPaginatedResponse<T>(): PaginatedResponse<T> {
  return {
    items: [],
    count: 0,
    hasMore: false,
  };
}

/**
 * Create a paginated response from an array
 */
export function createPaginatedResponse<T>(
  items: T[],
  options: {
    total?: number;
    hasMore?: boolean;
    nextRange?: string;
  } = {}
): PaginatedResponse<T> {
  return {
    items,
    count: items.length,
    total: options.total,
    hasMore: options.hasMore ?? false,
    nextRange: options.nextRange,
  };
}

/**
 * Parse the Next-Range header from Heroku response
 */
export function parseNextRange(response: Response): string | undefined {
  const nextRange = response.headers.get('Next-Range');
  return nextRange || undefined;
}

/**
 * Check if there are more results based on response status
 * Heroku returns 206 Partial Content when there are more results
 */
export function hasMoreResults(response: Response): boolean {
  return response.status === 206;
}

/**
 * Build range header for pagination
 */
export function buildRangeHeader(
  field: string,
  start?: string,
  max?: number
): Record<string, string> {
  const parts: string[] = [];

  if (start) {
    parts.push(`${field} ${start}`);
  }

  if (max) {
    if (parts.length === 0) {
      parts.push(`${field}`);
    }
    parts.push(`; max=${max}`);
  }

  if (parts.length === 0) {
    return {};
  }

  return { Range: parts.join('') };
}
