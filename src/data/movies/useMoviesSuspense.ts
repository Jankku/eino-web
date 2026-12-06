import { useSuspenseQueries } from '@tanstack/react-query';
import { client, type ApiQuery } from '../client';
import { PageParams } from '../types';
import { requirePagination } from '../pagination';
import { movieSortFields } from '../../models/movieSortOptions';
import { movieStatus } from '../../models/movieStatus';
import { findOption, parseOption } from '../../utils/optionUtil';

type UseMoviesProps = {
  status: string;
  sort?: string | null;
  order?: string | null;
  filter?: string | null;
};

type MovieListQuery = ApiQuery<'/list/movies/all'>;

const statuses = movieStatus.map((s) => s.value);
const sortFields = movieSortFields.map((f) => f.value);
const orders = ['ascending', 'descending'] as const;

/** Fetches the list of a status, or every movie when the status is 'all' or unknown. */
const getMovieList = (status: string, query: MovieListQuery) => {
  const listStatus = findOption(status, statuses);
  return listStatus
    ? client.get('/list/movies/{status}', { path: { status: listStatus }, query })
    : client.get('/list/movies/all', { query });
};

const toListQuery = ({ sort, order, filter }: Omit<UseMoviesProps, 'status'>) => ({
  sort: parseOption(sort, sortFields, 'title'),
  order: parseOption(order, orders, 'ascending'),
  filter: filter || undefined,
});

export const getMoviesQuery = async ({ status, ...params }: UseMoviesProps) => {
  const res = await getMovieList(status, toListQuery(params));
  return res.results;
};

export const useMoviesSuspense = ({
  status,
  sort,
  order,
  filter,
  page,
  pageSize,
}: UseMoviesProps & PageParams) => {
  const options = {
    status,
    sort: sort || 'title',
    order: order || 'ascending',
    filter: filter || '',
    page,
    pageSize,
  };
  const [movies, counts] = useSuspenseQueries({
    queries: [
      {
        queryKey: ['movies', 'page', options],
        queryFn: async () =>
          requirePagination(
            await getMovieList(options.status, {
              ...toListQuery(options),
              page: options.page,
              pageSize: options.pageSize,
            }),
          ),
      },
      {
        queryKey: ['movies', 'count'],
        queryFn: () => client.get('/list/movies/count'),
      },
    ],
  });

  return {
    data: movies.data.results,
    pagination: movies.data.pagination,
    isFetching: movies.isFetching,
    countByStatus: counts.data,
  };
};
