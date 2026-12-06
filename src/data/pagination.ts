import type { Pagination } from './types';

/**
 * The spec marks `pagination` optional because it is only present when `page` or `pageSize` is sent.
 * Use this for requests that always send them.
 */
export function requirePagination<T extends { pagination?: Pagination }>(response: T) {
  if (!response.pagination) throw new Error('Missing pagination in response');
  return response as T & { pagination: Pagination };
}
