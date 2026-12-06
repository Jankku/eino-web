import { DateTime } from 'luxon';
import { z } from '../zod';
import type { Schemas } from '../data/client';
import { movieStatus } from './movieStatus';

export const movieSchema = z.object({
  title: z.string().min(0).max(255).trim().default(''),
  studio: z.string().min(0).max(255).trim().default(''),
  director: z.string().min(0).max(255).trim().default(''),
  writer: z.string().min(0).max(255).trim().default(''),
  image_url: z.union([
    z.string().url().trim().startsWith('https').nullable().default(null),
    z.literal(''),
  ]),
  duration: z.coerce.number().nonnegative().default(0),
  year: z.coerce.number().nonnegative().default(DateTime.now().year),
  status: z.enum(movieStatus.map((s) => s.value)),
  score: z.coerce.number().nonnegative().max(10).default(0),
  note: z.string().nullish().default(''),
  start_date: z.string(),
  end_date: z.string(),
});

export type Movie = z.infer<typeof movieSchema>;

export type MovieWithId = Schemas['Movie'];

/**
 * Form values for a saved movie. The API returns null dates for some movies but requires both on
 * update, so a missing date falls back to the other one, then to when the movie was added.
 */
export const toMovieFormValues = (movie: MovieWithId): Movie =>
  movieSchema.parse({
    ...movie,
    start_date: movie.start_date ?? movie.end_date ?? movie.created_on,
    end_date: movie.end_date ?? movie.start_date ?? movie.created_on,
  });

export const getNewMovieValues = (
  movie: Movie,
  dirtyFields: Partial<Record<keyof Movie, boolean>>,
): Movie => {
  const now = DateTime.now();
  const time = {
    hour: now.hour,
    minute: now.minute,
    second: now.second,
    millisecond: now.millisecond,
  };
  return {
    ...movie,
    start_date: dirtyFields.start_date
      ? DateTime.fromISO(movie.start_date).set(time).toISO()!
      : now.toISO(),
    end_date: dirtyFields.end_date
      ? DateTime.fromISO(movie.end_date).set(time).toISO()!
      : now.toISO(),
  };
};

export const getMovieDefaults = () => {
  return movieSchema.parse({
    title: '',
    studio: '',
    director: '',
    writer: '',
    image_url: '',
    duration: 0,
    year: DateTime.now().year,
    status: JSON.parse(localStorage.getItem('newMovieStatus')!) || 'planned',
    score: 0,
    note: '',
    start_date: DateTime.now().toISO(),
    end_date: DateTime.now().toISO(),
  });
};
