import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const deleteMovieQuery = async (movieId: string) => {
  return await client.delete('/list/movies/delete/{movieId}', { path: { movieId } });
};

export const useDeleteMovie = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (movieId: string) => deleteMovieQuery(movieId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
};
