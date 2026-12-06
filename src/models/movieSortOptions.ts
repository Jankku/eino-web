import type { ApiQuery } from '../data/client';
import { movieStatus } from './movieStatus';

export type MovieSortField = NonNullable<ApiQuery<'/list/movies/all'>['sort']>;

export const movieSortStatuses = [{ value: 'all', name: 'All' }, ...movieStatus] as const;

export const movieSortFields = [
  { name: 'Title', value: 'title' },
  { name: 'Studio', value: 'studio' },
  { name: 'Director', value: 'director' },
  { name: 'Writer', value: 'writer' },
  { name: 'Duration', value: 'duration' },
  { name: 'Released', value: 'year' },
  { name: 'Status', value: 'status' },
  { name: 'Score', value: 'score' },
  { name: 'Start Date', value: 'start_date' },
  { name: 'End Date', value: 'end_date' },
  { name: 'Created', value: 'created_on' },
] as const satisfies readonly { name: string; value: MovieSortField }[];
