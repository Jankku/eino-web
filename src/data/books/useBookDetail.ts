import { useSuspenseQuery } from '@tanstack/react-query';
import { client } from '../client';

export const getBookDetailQuery = async (bookId: string) => {
  const res = await client.get('/list/books/book/{bookId}', { path: { bookId } });
  return res.results[0];
};

export const useBookDetail = (bookId: string) => {
  return useSuspenseQuery({
    queryKey: ['book', bookId],
    queryFn: () => getBookDetailQuery(bookId),
  });
};
