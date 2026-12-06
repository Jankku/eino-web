import { useSuspenseQuery } from '@tanstack/react-query';
import { PageParams } from '../types';
import { client } from '../client';
import { requirePagination } from '../pagination';

export const useAllBulletins = (params: PageParams) => {
  return useSuspenseQuery({
    queryKey: ['all_bulletins', 'page', params],
    queryFn: async () => requirePagination(await client.get('/admin/bulletins', { query: params })),
  });
};
