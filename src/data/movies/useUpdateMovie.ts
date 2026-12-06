import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';
import { getMovieDetailQuery } from './useMovieDetail';
import { Movie } from '../../models/movie';

const updateMovieQuery = async (movieId: string, movie: Movie) => {
  const res = await client.put('/list/movies/update/{movieId}', { path: { movieId }, json: movie });
  return res.results[0];
};

export const useUpdateMovie = (movieId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (editedMovie: Movie) => updateMovieQuery(movieId, editedMovie),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['movie', movieId] });
    },
  });
};

export const useUpdateMovieFormData = (visible: boolean, movieId: string) => {
  const queryClient = useQueryClient();
  return useQuery({
    enabled: visible,
    staleTime: Infinity,
    queryKey: ['movie', movieId],
    initialData: () => queryClient.getQueryData(['movie', movieId]),
    queryFn: () => getMovieDetailQuery(movieId),
  });
};
