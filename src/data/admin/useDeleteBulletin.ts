import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const deleteBulletinQuery = async (id: string) => {
  const res = await client.delete('/admin/bulletins/{bulletinId}', { path: { bulletinId: id } });
  return res.results[0].message;
};

export const useDeleteBulletin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: deleteBulletinQuery,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['all_bulletins'] }),
        queryClient.invalidateQueries({ queryKey: ['bulletins'] }),
      ]),
  });
};
