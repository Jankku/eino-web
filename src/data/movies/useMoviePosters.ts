import { useQuery } from '@tanstack/react-query';
import { client } from '../client';

export const getMoviePostersQuery = async (query: string) => {
  const res = await client.get('/list/movies/images', { query: { query } });
  return res.results;
};

export const useMoviePosters = (showPosters: boolean, query: string) =>
  useQuery({
    enabled: showPosters && query.length > 0,
    throwOnError: false,
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Infinity,
    queryKey: ['moviePosters', query],
    queryFn: () => getMoviePostersQuery(query),
  });
