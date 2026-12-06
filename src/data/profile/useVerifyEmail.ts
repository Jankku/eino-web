import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const verifyEmailQuery = async (otp: string) => {
  return await client.post('/email/verify', { json: { otp } });
};

export const useVerifyEmail = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: verifyEmailQuery,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['bulletins'] });
    },
  });
};
