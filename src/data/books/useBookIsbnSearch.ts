import { useMutation } from '@tanstack/react-query';
import { client } from '../client';
import { BookLookup } from '../../models/book';

export const searchBooksByIsbnQuery = async (isbn: string): Promise<BookLookup | null> => {
  const res = await client.get('/list/books/search/isbn/{isbn}', { path: { isbn } });
  return res.results[0] ?? null;
};

export const useBookIsbnSearch = () => {
  return useMutation({
    mutationFn: searchBooksByIsbnQuery,
  });
};
