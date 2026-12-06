import { useMutation } from '@tanstack/react-query';
import { client } from '../client';

const forgotPasswordQuery = async (email: string) => {
  const res = await client.post('/auth/password/forgot', { json: { email } });
  return res.results[0];
};

export const useForgotPassword = () =>
  useMutation({
    throwOnError: false,
    mutationFn: forgotPasswordQuery,
  });
