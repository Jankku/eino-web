import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { client } from '../client';

const searchMoviesQuery = async (query: string, signal: AbortSignal) => {
  const res = await client.get('/list/movies/search', { query: { query }, signal });
  return res.results;
};

export const useMovieSearch = (query: string) => {
  return useQuery({
    queryKey: ['movies', 'search', query],
    queryFn: ({ signal }) => searchMoviesQuery(query, signal),
    enabled: query.length > 0,
    placeholderData: keepPreviousData,
  });
};
