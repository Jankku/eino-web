import { useMutation } from '@tanstack/react-query';
import { client } from '../client';

const updateEmailQuery = async () => {
  return await client.post('/email/sendconfirmation');
};

export const useSendEmailConfirmation = () => {
  return useMutation({
    throwOnError: false,
    mutationFn: updateEmailQuery,
  });
};
