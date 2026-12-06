import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const changeUserStateQuery = async ({ id, disabled }: { id: string; disabled: boolean }) => {
  const options = { path: { userId: id } };
  const res = disabled
    ? await client.post('/admin/users/{userId}/enable', options)
    : await client.post('/admin/users/{userId}/disable', options);
  return res.results[0].message;
};

export const useChangeUserState = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: changeUserStateQuery,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
};
