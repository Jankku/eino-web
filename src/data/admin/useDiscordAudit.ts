import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, type ApiBody, type Schemas } from '../client';

export type DiscordAuditStatus = Schemas['DiscordAuditIntegration']['results'][0];
export type DiscordAuditSettings = Pick<DiscordAuditStatus, 'enabled' | 'actions'>;

const queryKey = ['discord_audit'] as const;

export const useDiscordAudit = () =>
  useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      const response = await client.get('/admin/integrations/discord', { signal });
      return response.results[0];
    },
  });

export const useUpdateDiscordAudit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (settings: ApiBody<'/admin/integrations/discord', 'patch'>) => {
      // An older status request must not overwrite the confirmed PATCH response.
      await queryClient.cancelQueries({ queryKey });
      const response = await client.patch('/admin/integrations/discord', {
        json: settings,
        // No automatic retries (PATCH isn't retried by method), but leave room for the token refresh retry.
        retry: { limit: 1, methods: [] },
      });
      return response.results[0];
    },
    onSuccess: (status) => queryClient.setQueryData(queryKey, status),
  });
};
