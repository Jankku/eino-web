import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { client, type Schemas } from '../client';

export type OverviewPeriod = { start_date: string; end_date: string };

export type AdminOverview = Schemas['AdminOverview']['results'][0];

export const useAdminOverview = (period: OverviewPeriod) =>
  useQuery({
    queryKey: ['admin_overview', period],
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      const response = await client.get('/admin/overview', { query: period, signal });
      return response.results[0];
    },
  });
