import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';
import { getBookDetailQuery } from './useBookDetail';
import { Book } from '../../models/book';

const updateBookQuery = async (bookId: string, book: Book) => {
  const res = await client.put('/list/books/update/{bookId}', { path: { bookId }, json: book });
  return res.results[0];
};

export const useUpdateBook = (bookId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (editedBook: Book) => updateBookQuery(bookId, editedBook),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['book', bookId] });
    },
  });
};

export const useUpdateBookFormData = (visible: boolean, bookId: string) => {
  const queryClient = useQueryClient();
  return useQuery({
    enabled: visible,
    staleTime: Infinity,
    queryKey: ['book', bookId],
    initialData: () => queryClient.getQueryData(['book', bookId]),
    queryFn: () => getBookDetailQuery(bookId),
  });
};
