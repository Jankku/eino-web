import { useQuery } from '@tanstack/react-query';
import { client } from '../client';

export const getBookCoversQuery = async (query: string) => {
  const res = await client.get('/list/books/images', { query: { query } });
  return res.results;
};

export const useBookCovers = (showCovers: boolean, query: string) =>
  useQuery({
    enabled: showCovers && query.length > 0,
    throwOnError: false,
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Infinity,
    queryKey: ['bookCovers', query],
    queryFn: () => getBookCoversQuery(query),
  });
