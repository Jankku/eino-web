import { useMutation } from '@tanstack/react-query';
import { client, type ApiBody } from '../client';

export type DeleteAccountBody = ApiBody<'/profile/deleteaccount', 'post'>;

const deleteAccountQuery = async (body: DeleteAccountBody) => {
  const res = await client.post('/profile/deleteaccount', { json: body });
  return res.results[0].message;
};

export const useDeleteAccount = () =>
  useMutation({
    throwOnError: false,
    mutationFn: deleteAccountQuery,
  });
