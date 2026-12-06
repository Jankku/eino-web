import { useMutation } from '@tanstack/react-query';
import { client } from '../client';
import { Credentials } from './auth.schema';

const loginUserQuery = async (credentials: Credentials) => {
  return await client.post('/auth/login', { json: credentials });
};

export const useLoginUser = () =>
  useMutation({
    throwOnError: false,
    mutationFn: (credentials: Credentials) => loginUserQuery(credentials),
  });
