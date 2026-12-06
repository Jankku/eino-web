import { useQuery } from '@tanstack/react-query';
import { client } from '../client';

const generateUrlQuery = async () => {
  const res = await client.post('/auth/2fa/generate');
  return res.results[0];
};

export const useGenerate2FAUrl = (visible: boolean) => {
  return useQuery({
    enabled: visible,
    throwOnError: false,
    queryKey: ['2fa', 'generate'],
    queryFn: generateUrlQuery,
    refetchOnWindowFocus: false,
    retry: false,
  });
};
