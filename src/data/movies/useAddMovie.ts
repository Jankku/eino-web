import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';
import { Movie } from '../../models/movie';

const addMovieQuery = async (movie: Movie) => {
  return await client.post('/list/movies/add', { json: movie });
};

export const useAddMovie = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (movie: Movie) => addMovieQuery(movie),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
};
