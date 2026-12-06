import { useQuery } from '@tanstack/react-query';
import { client } from '../client';

const passwordStrengthQuery = async (password: string) => {
  const res = await client.post('/auth/passwordstrength', { json: { password } });
  return res.results[0];
};

export const usePasswordStrength = (password: string) =>
  useQuery({
    enabled: !!password,
    queryKey: ['passwordstrength', password],
    queryFn: () => passwordStrengthQuery(password),
    gcTime: 0,
    placeholderData: (previousData) => previousData,
  });
