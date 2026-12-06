import { useSuspenseQueries } from '@tanstack/react-query';
import { client, type ApiQuery } from '../client';
import { PageParams } from '../types';
import { requirePagination } from '../pagination';
import { bookSortFields } from '../../models/bookSortOptions';
import { bookStatus } from '../../models/bookStatus';
import { findOption, parseOption } from '../../utils/optionUtil';

type UseBooksProps = {
  status: string;
  sort?: string | null;
  order?: string | null;
  filter?: string | null;
};

type BookListQuery = ApiQuery<'/list/books/all'>;

const statuses = bookStatus.map((s) => s.value);
const sortFields = bookSortFields.map((f) => f.value);
const orders = ['ascending', 'descending'] as const;

/** Fetches the list of a status, or every book when the status is 'all' or unknown. */
const getBookList = (status: string, query: BookListQuery) => {
  const listStatus = findOption(status, statuses);
  return listStatus
    ? client.get('/list/books/{status}', { path: { status: listStatus }, query })
    : client.get('/list/books/all', { query });
};

const toListQuery = ({ sort, order, filter }: Omit<UseBooksProps, 'status'>) => ({
  sort: parseOption(sort, sortFields, 'title'),
  order: parseOption(order, orders, 'ascending'),
  filter: filter || undefined,
});

export const getBooksQuery = async ({ status, ...params }: UseBooksProps) => {
  const res = await getBookList(status, toListQuery(params));
  return res.results;
};

export const useBooksSuspense = ({
  status,
  sort,
  order,
  filter,
  page,
  pageSize,
}: UseBooksProps & PageParams) => {
  const options = {
    status,
    sort: sort || 'title',
    order: order || 'ascending',
    filter: filter || '',
    page,
    pageSize,
  };
  const [books, counts] = useSuspenseQueries({
    queries: [
      {
        queryKey: ['books', 'page', options],
        queryFn: async () =>
          requirePagination(
            await getBookList(options.status, {
              ...toListQuery(options),
              page: options.page,
              pageSize: options.pageSize,
            }),
          ),
      },
      {
        queryKey: ['books', 'count'],
        queryFn: () => client.get('/list/books/count'),
      },
    ],
  });

  return {
    data: books.data.results,
    pagination: books.data.pagination,
    isFetching: books.isFetching,
    countByStatus: counts.data,
  };
};
