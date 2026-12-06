import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const deleteUserQuery = async (id: string) => {
  const res = await client.delete('/admin/users/{userId}', { path: { userId: id } });
  return res.results[0].message;
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: deleteUserQuery,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
};
