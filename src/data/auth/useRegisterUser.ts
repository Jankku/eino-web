import { useMutation } from '@tanstack/react-query';
import { client } from '../client';
import { RegisterRequest } from './auth.schema';

const registerUserQuery = async (credentials: RegisterRequest) => {
  return await client.post('/auth/register', { json: credentials });
};

export const useRegisterUser = () =>
  useMutation({
    throwOnError: false,
    mutationFn: (credentials: RegisterRequest) => registerUserQuery(credentials),
  });
