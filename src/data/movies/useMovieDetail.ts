import { useSuspenseQuery } from '@tanstack/react-query';
import { client } from '../client';

export const getMovieDetailQuery = async (movieId: string) => {
  const res = await client.get('/list/movies/movie/{movieId}', { path: { movieId } });
  return res.results[0];
};

export const useMovieDetail = (movieId: string) => {
  return useSuspenseQuery({
    queryKey: ['movie', movieId],
    queryFn: () => getMovieDetailQuery(movieId),
  });
};
