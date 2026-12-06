import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';
import { Bulletin } from '../../models/bulletin';

type CreateBulletin = Bulletin & { visibleToUserIds?: string[] };

const createBulletinQuery = async (body: CreateBulletin) => {
  const res = await client.post('/admin/bulletins', { json: body });
  return res.results[0].message;
};

export const useCreateBulletin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBulletinQuery,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['all_bulletins'] }),
        queryClient.invalidateQueries({ queryKey: ['bulletins'] }),
        queryClient.invalidateQueries({ queryKey: ['admin_overview'] }),
      ]),
  });
};
