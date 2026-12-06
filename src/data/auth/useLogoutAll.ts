import { useMutation } from '@tanstack/react-query';
import { client } from '../client';

const logoutAllQuery = async () => {
  const res = await client.post('/auth/logout/all');
  return res.results[0].message;
};

export const useLogoutAll = () =>
  useMutation({
    throwOnError: false,
    mutationFn: logoutAllQuery,
  });
