import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { client } from '../client';

const searchBooksQuery = async (query: string, signal: AbortSignal) => {
  const res = await client.get('/list/books/search', { query: { query }, signal });
  return res.results;
};

export const useBookSearch = (query: string) => {
  return useQuery({
    queryKey: ['books', 'search', query],
    queryFn: ({ signal }) => searchBooksQuery(query, signal),
    enabled: query.length > 0,
    placeholderData: keepPreviousData,
  });
};
