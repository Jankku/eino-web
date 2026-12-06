import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const deleteBookQuery = async (bookId: string) => {
  return await client.delete('/list/books/delete/{bookId}', { path: { bookId } });
};

export const useDeleteBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookId: string) => deleteBookQuery(bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
};
