import { api } from './api';
import { PaginatedResponse, PageParams, Pagination } from './types';

export async function getPage<T>(
  path: string,
  params: PageParams,
  searchParams: Record<string, string> = {},
) {
  return api
    .get(path, {
      searchParams: {
        ...Object.fromEntries(Object.entries(searchParams).filter(([, value]) => value !== '')),
        ...params,
      },
    })
    .json<PaginatedResponse<T>>();
}

/**
 * The spec marks `pagination` optional because it is only present when `page` or `pageSize` is sent.
 * Use this for requests that always send them.
 */
export function requirePagination<T extends { pagination?: Pagination }>(response: T) {
  if (!response.pagination) throw new Error('Missing pagination in response');
  return response as T & { pagination: Pagination };
}
