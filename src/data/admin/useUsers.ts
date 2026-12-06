import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { PageParams } from '../types';
import { client, type Schemas } from '../client';
import { requirePagination } from '../pagination';

export type User = Schemas['UserPage']['results'][number];

const usersQuery = async () => {
  const res = await client.get('/admin/users');
  return res.results;
};

export const useUsers = (params: PageParams) => {
  return useSuspenseQuery({
    queryKey: ['users', 'page', params],
    queryFn: async () => requirePagination(await client.get('/admin/users', { query: params })),
  });
};

export const useFindUser = (query: string) => {
  const { data } = useQuery({
    enabled: query.length > 0,
    queryKey: ['users', 'full'],
    queryFn: usersQuery,
    staleTime: Infinity,
  });
  return { users: data || [] };
};
