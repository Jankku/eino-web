import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const revokeUserSessionsQuery = async (id: string) => {
  const res = await client.post('/admin/users/{userId}/sessions/revoke', { path: { userId: id } });
  return res.results[0].message;
};

export const useRevokeUserSessions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: revokeUserSessionsQuery,
    // If the admin revoked their own sessions, this refetch fails with "Token revoked"
    // and the API client logs them out.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
};
