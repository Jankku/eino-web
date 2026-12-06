import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from '../../zod';
import { client, type ApiBody, type Schemas } from '../client';
import { apiEnum } from '../../utils/zodUtil';

type AuditAction = Schemas['AuditAction'];

// The generated types only exist at compile time, so check the body before the page relies on it.
const responseSchema = z.object({
  results: z.tuple([
    z.object({
      enabled: z.boolean(),
      actions: z.array(apiEnum<AuditAction>()),
      available_actions: z.array(apiEnum<AuditAction>()),
      webhook_configured: z.boolean(),
      pending_count: z.number().int().nonnegative(),
      last_success_on: z.iso.datetime({ offset: true }).nullable(),
      last_error: z.string().nullable(),
    }),
  ]),
}) satisfies z.ZodType<Schemas['DiscordAuditIntegration']>;

export type DiscordAuditStatus = Schemas['DiscordAuditIntegration']['results'][0];
export type DiscordAuditSettings = Pick<DiscordAuditStatus, 'enabled' | 'actions'>;

const queryKey = ['discord_audit'] as const;

export const useDiscordAudit = () =>
  useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      const response = await client.get('/admin/integrations/discord', { signal });
      return responseSchema.parse(response).results[0];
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
      return responseSchema.parse(response).results[0];
    },
    onSuccess: (status) => queryClient.setQueryData(queryKey, status),
  });
};
