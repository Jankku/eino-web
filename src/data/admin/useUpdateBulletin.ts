import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';
import { bulletinSchema } from '../../models/bulletin';
import { z } from '../../zod';

export const updateBulletinSchema = bulletinSchema.extend({ id: z.string() });

export type UpdateBulletin = z.infer<typeof updateBulletinSchema>;

const updateBulletinQuery = async (bulletin: UpdateBulletin) => {
  const res = await client.put('/admin/bulletins/{bulletinId}', {
    path: { bulletinId: bulletin.id },
    json: bulletin,
  });
  return res.results[0].message;
};

export const useUpdateBulletin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBulletinQuery,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['all_bulletins'] }),
        queryClient.invalidateQueries({ queryKey: ['bulletins'] }),
      ]),
  });
};
