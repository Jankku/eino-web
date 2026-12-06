import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';
import { zodFields } from '../../utils/zodUtil';
import { z } from '../../zod';

export const updateUserSchema = z.object({
  user_id: z.uuid(),
  username: zodFields.username,
  email: zodFields.optionalEmail,
  email_verified_on: zodFields.optionalDate,
  role_id: z.number().int().positive(),
  profile_picture_path: z.string().nullable(),
  totp_enabled_on: zodFields.optionalDate,
});

export type UpdateUser = z.infer<typeof updateUserSchema>;

const updateUserQuery = async (user: UpdateUser) => {
  const res = await client.put('/admin/users/{userId}', {
    path: { userId: user.user_id },
    json: user,
  });
  return res.results[0].message;
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: updateUserQuery,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
};
