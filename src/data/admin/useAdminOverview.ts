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
      // The generated types only exist at compile time. Fail the query on an unexpected body so the
      // page shows its error state instead of crashing.
      if (response.results.length !== 1 || !response.results[0]?.security_events) {
        throw new Error('Invalid overview response');
      }
      return response.results[0];
    },
  });
