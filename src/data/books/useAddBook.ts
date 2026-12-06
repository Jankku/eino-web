import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';
import { Book } from '../../models/book';

const addBookQuery = async (book: Book) => {
  return await client.post('/list/books/add', { json: book });
};

export const useAddBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newBook: Book) => addBookQuery(newBook),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
};
