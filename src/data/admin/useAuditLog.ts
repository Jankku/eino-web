import { useSuspenseQuery } from '@tanstack/react-query';
import { PageParams } from '../types';
import { client, type Schemas } from '../client';
import { requirePagination } from '../pagination';

export type Audit = Schemas['AuditLogEntry'];

export const securityEventsFilter = 'security_events';
export const securityEventsAuditUrl = `/admin/audits?${securityEventsFilter}=true`;

export const useAuditLog = (params: PageParams, securityEventsOnly: boolean) => {
  return useSuspenseQuery({
    queryKey: ['audits', 'page', params, securityEventsOnly],
    queryFn: async () =>
      requirePagination(
        await client.get('/admin/audits', {
          query: { ...params, ...(securityEventsOnly && { [securityEventsFilter]: 'true' }) },
        }),
      ),
  });
};
