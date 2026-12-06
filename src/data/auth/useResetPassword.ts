import { useMutation } from '@tanstack/react-query';
import { client, type ApiBody } from '../client';

export type ResetPasswordBody = ApiBody<'/auth/password/reset', 'post'>;

const resetPasswordQuery = async (body: ResetPasswordBody) => {
  const res = await client.post('/auth/password/reset', { json: body });
  return res.results[0].message;
};

export const useResetPassword = () =>
  useMutation({
    throwOnError: false,
    mutationFn: resetPasswordQuery,
  });
